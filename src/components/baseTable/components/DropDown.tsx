'use client';

import React, {
  ChangeEvent,
  DragEvent,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import styles from './dropDownStyles.module.scss';
import UploadIcon from '../../../../public/images/icons/UploadIcon';
import * as XLSX from 'xlsx';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import Spinner from '@/shared/ui/spinner/Spinner';
import TrashIcon from '../../../../public/images/icons/TrashIcon';

export type ImportType = 'excel' | 'google';

const availableFileTypes = ['xlsx', 'xls'];

export interface ParsedData<T = Record<string, string | number | null>> {
  headers: string[];
  rows: T[];
}

export interface FileDropDropdownProps<T = Record<string, string | number | null>> {
  onImport: (headers: string[], rows: T[]) => Promise<void>;
  isImporting?: boolean;
  onClose: () => void;
  importType: string;
}

export interface ChildRef {
  handleFileImport: () => void;
  handleImportFromGoogleSheet: () => void;
}

function FileDropDropdownInner<T>(
  { onImport, isImporting = false, onClose, importType }: FileDropDropdownProps<T>,
  ref: React.Ref<ChildRef>,
) {
  const { showToast } = useToast();

  const [sheetUrl, setSheetUrl] = useState('');
  const [parsedData, setParsedData] = useState<ParsedData<T> | null>(null);
  const [localIsImporting, setLocalIsImporting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const currentIsImporting = isImporting || localIsImporting;

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const event = {
        target: {
          files,
        },
      } as ChangeEvent<HTMLInputElement>;
      handleFileChange(event);
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      const extension = selectedFile.name.split('.').pop() || '';
      if (!availableFileTypes.includes(extension)) {
        setError('Не верный формат файла. Повторите попытку');
        return;
      }
      setLoading(true);
      setError('');
      setFiles([selectedFile]);
      parseFile(selectedFile);
    }
  };

  const parseFile = (file: File) => {
    const reader = new FileReader();

    reader.onload = (evt) => {
      if (!evt.target?.result) return;

      const bstr = evt.target.result as string;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const dataArr = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });

      if (dataArr.length > 0) {
        const headers = dataArr[0] as string[];
        const rows = dataArr
          .slice(1)
          .map((row: unknown[]) => {
            const obj: Record<string, string | number | null> = {};
            headers.forEach((col, idx) => {
              obj[col] = row[idx] as string | number;
            });
            return obj as T;
          })
          .filter((rowObj) =>
            Object.values(rowObj as Record<string, unknown>).some(
              (val) => val !== undefined && val !== null && val !== '',
            ),
          );

        setParsedData({ headers, rows });
      }
    };

    reader.readAsBinaryString(file);
  };

  useEffect(() => {
    if (parsedData) {
      setLoading(false);
    }
  }, [parsedData]);

  const handleFileImport = async () => {
    if (!parsedData) return;

    setLocalIsImporting(true);
    try {
      await onImport(parsedData.headers, parsedData.rows);
      handleClose();
    } catch (error) {
      console.error('Import error:', error);
    } finally {
      setLocalIsImporting(false);
      /**/
      removeFile();
    }
  };

  const handleImportFromGoogleSheet = async () => {
    if (!sheetUrl.trim()) return;

    setLocalIsImporting(true);
    try {
      const match = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (!match) {
        throw new Error('Невалидная ссылка Google Таблицы');
      }

      const sheetId = match[1];
      const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
      const response = await fetch(csvUrl);
      const csvText = await response.text();

      const wb = XLSX.read(csvText, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const dataArr = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });

      if (dataArr.length > 0) {
        const headers = dataArr[0] as string[];
        const rows = dataArr
          .slice(1)
          .map((row: unknown[]) => {
            const obj: Record<string, string | number | null> = {};
            headers.forEach((col, idx) => {
              obj[col] = row[idx] as string | number;
            });
            return obj as T;
          })
          .filter((rowObj) =>
            Object.values(rowObj as Record<string, unknown>).some(
              (val) => val !== undefined && val !== null && val !== '',
            ),
          );

        await onImport(headers, rows);
        handleClose();
      }
    } catch (error) {
      showToast(
        'Ошибка импорта из Google Таблиц, пожалуйста проверьте открыт ли доступ к файлу по ссылке',
        ToastType.Error,
      );
      throw error;
    } finally {
      setLocalIsImporting(false);
    }
  };

  const handleClose = () => {
    setSheetUrl('');
    setParsedData(null);
    setFiles([]);
    setError('');
    onClose();
  };

  useImperativeHandle(ref, () => ({
    handleFileImport,
    handleImportFromGoogleSheet,
  }));

  const fileName = files[0]?.name || '';

  const removeFile = () => {
    setFiles([]);
    setParsedData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={styles.dropZoneWp}>
      {loading && (
        <div className={styles.loading}>
          <Spinner size="32" color="#000" />
        </div>
      )}
      {importType === 'excel' && (
        <div
          className={`${styles.dropzone} ${isDragging ? styles.dragging : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={openFileDialog}
          style={{ display: parsedData ? 'none' : 'flex' }}
        >
          <div className={styles.inner}>
            <div style={{ marginBottom: 28 }}>
              <UploadIcon />
            </div>
            <p>
              Перетащите файл в данную область или{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openFileDialog();
                }}
                style={{ color: '#762ADA' }}
              >
                загрузите
              </button>
            </p>
          </div>
          <input
            type="file"
            multiple={false}
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>
      )}
      {importType === 'google' && (
        <div style={{ width: '100%' }} className={styles.googleImport}>
          <input
            style={{ width: '100%' }}
            type="text"
            placeholder="Вставьте ссылку на Google Таблицу"
            value={sheetUrl}
            onChange={(e) => setSheetUrl(e.target.value)}
            disabled={currentIsImporting}
          />
        </div>
      )}
      <div className={styles.error}>{error}</div>
      {parsedData && (
        <div className={styles.parsedFile}>
          <div className={styles.left}>{fileName.substring(0, fileName.lastIndexOf('.'))}</div>
          <div className={styles.right}>
            <span>.{fileName.substring(fileName.lastIndexOf('.') + 1)}</span>
            <span style={{ margin: '0 4px' }}>/</span>
            <span>{(files[0].size / 1000000).toFixed(1)}Mb</span>
            <div style={{ marginLeft: 10, cursor: 'pointer' }} onClick={removeFile}>
              <TrashIcon />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const FileDropDropdown = forwardRef(FileDropDropdownInner) as <T>(
  props: FileDropDropdownProps<T> & { ref?: React.Ref<ChildRef> },
) => React.ReactElement;

export default FileDropDropdown;
