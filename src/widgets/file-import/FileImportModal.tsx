'use client';

import React, { CSSProperties, useState, useRef, useCallback } from 'react';
import { FileDropZone, FileDropZoneRef } from '@/shared/ui/file-import';
import { ImportType, FileImportError } from '@/features/file-import';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import Radio from '@/shared/ui/radio/Radio';
import LoadingSpinner from '@/shared/ui/loading-spinner';

export interface FileImportModalProps<T = Record<string, string | number | null>> {
  isOpen: boolean;
  onClose: () => void;
  onImport: (headers: string[], rows: T[]) => Promise<void>;
  title?: string;
  excelTemplateUrl?: string;
  googleTemplateUrl?: string;
  importType?: ImportType;
  forceStyles?: CSSProperties;
  revalidateTable?: () => void;
  isImporting?: boolean;
}

export function FileImportModal<T = Record<string, string | number | null>>({
  isOpen,
  onClose,
  onImport,
  title = 'Импорт данных',
  excelTemplateUrl,
  googleTemplateUrl,
  importType: initialImportType = 'excel',
  forceStyles,
  revalidateTable,
  isImporting: externalIsImporting = false,
}: FileImportModalProps<T>) {
  const { showToast } = useToast();
  const [curType, setCurType] = useState<ImportType>(initialImportType);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const childRef = useRef<FileDropZoneRef>(null);

  const currentIsImporting = externalIsImporting || isImporting;

  const handleReadyChange = useCallback((ready: boolean) => {
    setIsReady(ready);
  }, []);

  const handleTypeChange = (type: ImportType) => {
    setCurType(type);
    setIsReady(false);
    setError('');
  };

  const handleClick = async () => {
    if (!childRef.current || !isReady) {
      return;
    }

    setIsImporting(true);
    setError('');
    try {
      await childRef.current.submitImport();

      showToast('Данные успешно импортированы', ToastType.Access);
      if (revalidateTable) {
        revalidateTable();
      }
      onClose();
    } catch (error) {
      console.error('Import error:', error);
      const errorMessage =
        error instanceof FileImportError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Ошибка при импорте данных. Пожалуйста, проверьте формат файла или ссылку на Google Таблицу';
      setError(errorMessage);
    } finally {
      setIsImporting(false);
    }
  };

  const modalheader = (
    <div className="flex gap-2 justify-end">
      <Button
        size="md"
        onClick={onClose}
        variant="outline"
        disabled={currentIsImporting}
        className="!w-21.25"
      >
        Отмена
      </Button>
      <Button
        size="md"
        onClick={handleClick}
        variant="primary"
        disabled={!isReady || currentIsImporting}
        className="!w-26.5"
      >
        Сохранить
      </Button>
    </div>
  );

  return (
    <Modal
      size="sm"
      forceStyles={forceStyles}
      title={title}
      isOpen={isOpen}
      onClose={currentIsImporting ? undefined : onClose}
      additionalButtonsTop={modalheader}
    >
      <div className="relative p-6 h-full overflow-y-auto">
        {currentIsImporting && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-lg bg-background/85">
            <LoadingSpinner size={48} />
            <p className="mt-4 text-sm font-medium text-gray-800">Импорт данных...</p>
            <p className="mt-1 text-xs text-gray-600">
              Это может занять некоторое время, пожалуйста, не закрывайте окно
            </p>
          </div>
        )}

        <div>
          {(excelTemplateUrl || googleTemplateUrl) && (
            <div className="text-gray-700 text-sm mb-4 w-101.5 mx-auto">
              <p>
                Для успешного импорта данных из Excel или Google Таблиц, используйте наш
                {googleTemplateUrl && (
                  <>
                    <a
                      href={googleTemplateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-primary-500 mx-1"
                    >
                      шаблон Google Таблиц
                    </a>
                    или
                  </>
                )}
                {excelTemplateUrl && (
                  <a href={excelTemplateUrl} download className="ml-1 underline text-primary-500">
                    скачайте шаблон Excel
                  </a>
                )}
                .
              </p>
              <p>Максимальный размер: 5Mb</p>
            </div>
          )}

          <div className="mb-8" style={{ opacity: isLoading ? 0.7 : 1 }}>
            <div>
              <div className="text-sm text-gray-600 mb-4">Выберите тип файла</div>
              <div className="flex items-center">
                <div className="mr-3.75 text-xs text-gray-800">
                  <Radio
                    id="file-import-excel"
                    name="file-import-type"
                    label="Excel"
                    checked={curType === 'excel'}
                    onChange={() => handleTypeChange('excel')}
                    disabled={isLoading || currentIsImporting}
                  />
                </div>
                <div className="mr-3.75 text-xs text-gray-800">
                  <Radio
                    id="file-import-google"
                    name="file-import-type"
                    label="Google Sheets"
                    checked={curType === 'google'}
                    onChange={() => handleTypeChange('google')}
                    disabled={isLoading || currentIsImporting}
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <FileDropZone
              ref={childRef}
              onImport={onImport}
              importType={curType}
              onReadyChange={handleReadyChange}
              onLoadingChange={setIsLoading}
              errorMessage={error}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}
