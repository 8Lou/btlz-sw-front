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
import clsx from 'clsx';
import UploadIcon from '@/icons/UploadIcon';
import TrashIcon from '@/icons/TrashIcon';
import Input from '@/shared/ui/input/Input';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import styles from './FileDropZone.module.scss';
import {
  extractSheetGid,
  extractSheetId,
  fetchGoogleSheetData,
  ImportType,
  ParsedData,
  parseGoogleSheetData,
  validateFileType,
} from '@/features/file-import';
import { readExcelFile } from '@/features/file-import/lib/readExcelFile';
import { Sizes } from '@/shared/types/enums';
import { formatFileSize } from '@/utils/format';

export interface FileDropZoneProps<T = Record<string, string | number | null>> {
  onImport: (headers: string[], rows: T[]) => Promise<void>;
  isImporting?: boolean;
  importType: ImportType;
  onReadyChange?: (isReady: boolean) => void;
  onLoadingChange?: (isLoading: boolean) => void;
  errorMessage?: string;
}

export interface FileDropZoneRef {
  submitImport: () => Promise<void>;
  isReady: () => boolean;
}

function FileDropZoneInner<T>(
  {
    onImport,
    isImporting = false,
    importType,
    onReadyChange,
    onLoadingChange,
    errorMessage,
  }: FileDropZoneProps<T>,
  ref: React.Ref<FileDropZoneRef>,
) {
  const [sheetUrl, setSheetUrl] = useState('');
  const [parsedData, setParsedData] = useState<ParsedData<T> | null>(null);
  const [localIsImporting, setLocalIsImporting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string>(errorMessage || '');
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

      if (!validateFileType(selectedFile.name)) {
        setError('Не верный формат файла. Допустимый формат: .xlsx, .xls');

        return;
      }

      setLoading(true);
      setError('');
      setFiles([selectedFile]);
      onLoadingChange?.(true);
      parseFile(selectedFile);
    }
  };

  const parseFile = (file: File) => {
    readExcelFile<T>(file)
      .then((parsed) => {
        setParsedData(parsed);
      })
      .catch((error) => {
        setError(error instanceof Error ? error.message : 'Неожиданная ошибка при обработке файла');
        console.error('Parse file error:', error);
      })
      .finally(() => {
        setLoading(false);
        onLoadingChange?.(false);
      });
  };

  useEffect(() => {
    if (parsedData) {
      setLoading(false);
    }
  }, [parsedData]);

  useEffect(() => {
    if (onReadyChange) {
      const isReady = importType === 'excel' ? !!parsedData : !!sheetUrl.trim();

      onReadyChange(isReady);
    }
  }, [parsedData, sheetUrl, importType, onReadyChange]);

  useEffect(() => {
    if (errorMessage !== undefined) {
      setError(errorMessage);
    }
  }, [errorMessage]);

  useEffect(() => {
    setError('');
  }, [importType]);

  const handleFileImport = async () => {
    if (!parsedData) return;

    setLocalIsImporting(true);

    try {
      await onImport(parsedData.headers, parsedData.rows);
      removeFile();
    } catch (error) {
      console.error('Import error:', error);
      throw error;
    } finally {
      setLocalIsImporting(false);
    }
  };

  const handleImportFromGoogleSheet = async () => {
    if (!sheetUrl.trim()) return;

    setLocalIsImporting(true);

    try {
      const sheetId = extractSheetId(sheetUrl);
      const sheetGid = extractSheetGid(sheetUrl);
      const csvText = await fetchGoogleSheetData(sheetId, sheetGid);
      const parsed = parseGoogleSheetData<T>(csvText);

      await onImport(parsed.headers, parsed.rows);
    } catch (error) {
      throw error;
    } finally {
      setLocalIsImporting(false);
    }
  };

  const submitImport = async () => {
    if (importType === 'excel') {
      await handleFileImport();

      return;
    }

    if (importType === 'google') {
      await handleImportFromGoogleSheet();
    }
  };

  const removeFile = () => {
    setFiles([]);
    setParsedData(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  useImperativeHandle(ref, () => ({
    submitImport,
    isReady: () => {
      if (importType === 'excel') {
        return !!parsedData;
      }

      if (importType === 'google') {
        return !!sheetUrl.trim();
      }

      return false;
    },
  }));

  const fileName = files[0]?.name || '';

  return (
    <div className="relative">
      {importType === 'excel' && (
        <div
          className={clsx(
            'border border-dashed rounded-xl border-gray-400 bg-gray-200 select-none transition-colors w-full h-[300px] flex items-center justify-center text-sm text-gray-700',
            !loading && 'cursor-pointer',
            isDragging && !loading && 'bg-dropzone-hover',
            (parsedData || files[0]) && 'hidden',
          )}
          onDragOver={loading ? undefined : handleDragOver}
          onDragLeave={loading ? undefined : handleDragLeave}
          onDrop={loading ? undefined : handleDrop}
          onClick={loading ? undefined : openFileDialog}
        >
          {loading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-[351px]">
                <div className="w-full h-1 bg-gray-300 rounded-1 overflow-hidden">
                  <div
                    className={clsx('h-full w-[30%] bg-primary-500 rounded-1', styles.progressBar)}
                  />
                </div>
              </div>
              <p className="text-sm text-gray-800">Загрузка файла ...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center text-sm gap-6">
              <div className="mr-7">
                <UploadIcon />
              </div>
              <p>
                Перетащите файл в данную область или
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openFileDialog();
                  }}
                  className="ml-1 bg-transparent border-0 text-primary-500 cursor-pointer p-0 hover:text-[#5a6f91]"
                >
                  загрузите
                </button>
              </p>
            </div>
          )}
          <input
            type="file"
            multiple={false}
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      )}
      {importType === 'google' && (
        <InfoTooltip
          text="Убедитесь, что доступ по ссылке открыт для чтения"
          position="bottom"
          textWrap
        >
          <div className="w-full">
            <Input
              size={Sizes.Lg}
              type="text"
              placeholder="Вставьте ссылку на таблицу"
              value={sheetUrl}
              onChange={(e) => setSheetUrl(e.target.value)}
              disabled={currentIsImporting}
              postfixIcon={<TrashIcon />}
              onPostfixIconClick={() => setSheetUrl('')}
            />
          </div>
        </InfoTooltip>
      )}
      {importType === 'excel' && files[0] && (
        <div className="flex rounded-lg items-center px-4 h-13 w-full border border-gray-200 shadow-xs mb-2 justify-between">
          <div className="max-w-[200px] truncate text-gray-900 font-medium text-base">
            {fileName.substring(0, fileName.lastIndexOf('.'))}
          </div>
          <div className="text-gray-600 text-base flex items-center">
            <span>.{fileName.substring(fileName.lastIndexOf('.') + 1)}</span>
            <span className="mx-0.5 text-gray-400">/</span>
            <span>{formatFileSize(files[0].size)}</span>
            <div className="ml-2.5 cursor-pointer" onClick={removeFile}>
              <TrashIcon />
            </div>
          </div>
        </div>
      )}
      {error && (
        <div className="mt-6 text-xs text-danger max-h-72 overflow-y-auto">
          {error.split('\n').map((errorLine, index) => (
            <div key={index}>{errorLine}</div>
          ))}
        </div>
      )}
    </div>
  );
}

export const FileDropZone = forwardRef(FileDropZoneInner) as <T>(
  props: FileDropZoneProps<T> & { ref?: React.Ref<FileDropZoneRef> },
) => React.ReactElement;
