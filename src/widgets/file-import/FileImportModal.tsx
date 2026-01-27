'use client';

import React, { CSSProperties, useState, useRef, useCallback } from 'react';
import { FileDropZone, FileDropZoneRef } from '@/shared/ui/file-import';
import { ImportType, FileImportError } from '@/features/file-import';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';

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
  const childRef = useRef<FileDropZoneRef>(null);

  const currentIsImporting = externalIsImporting || isImporting;

  const handleReadyChange = useCallback((ready: boolean) => {
    setIsReady(ready);
  }, []);

  const handleTypeChange = (type: ImportType) => {
    setCurType(type);
    setIsReady(false);
  };

  const handleClick = async () => {
    if (!childRef.current || !isReady) {
      return;
    }

    setIsImporting(true);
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
      showToast(errorMessage, ToastType.Error);
    } finally {
      setIsImporting(false);
    }
  };

  const modalheader = (
    <div className="absolute top-6 -left-[60px] w-[calc(100%+100px)] flex items-center justify-end pb-[15px] border-b border-[#F1F1F4]">
      <div className="mr-[50px] flex items-center">
        <Button size={'xxs'} onClick={onClose} variant="outline" disabled={currentIsImporting} className="mr-2 w-20">
          Отмена
        </Button>
        <Button size={'xxs'} onClick={handleClick} variant="primary" disabled={!isReady || currentIsImporting} className="w-20">
          Сохранить
        </Button>
      </div>
    </div>
  );

  return (
    <Modal
      size={'sm'}
      forceStyles={forceStyles}
      title={title}
      isOpen={isOpen}
      onClose={onClose}
      additionalButtonsTop={modalheader}
    >
      <div className="relative p-5 h-full overflow-y-auto">
        <div>
          {(excelTemplateUrl || googleTemplateUrl) && (
            <div className="text-[#4B5675] text-xs mb-4">
              <p>
                Для успешного импорта данных из Excel или Google Таблиц, используйте наш{' '}
                {googleTemplateUrl && (
                  <>
                    <a href={googleTemplateUrl} target="_blank" rel="noopener noreferrer" className="underline text-[#762ADA]">
                      шаблон Google Таблиц
                    </a>
                    &nbsp; или &nbsp;
                  </>
                )}
                {excelTemplateUrl && (
                  <a href={excelTemplateUrl} download className="underline text-[#762ADA]">
                    скачайте шаблон Excel
                  </a>
                )}
                .
              </p>
            </div>
          )}

          <div className="mb-4">
            <div>
              <div className="text-xs text-[#78829D] mb-2.5">Выберите тип файла</div>
              <div className="flex items-center">
                <div
                  onClick={() => handleTypeChange('excel')}
                  className="flex items-center text-[#252F4A] text-xs mr-[15px] cursor-pointer"
                >
                  <div
                    className={`w-[22px] h-[22px] rounded-full mr-1 ${
                      curType === 'excel'
                        ? 'shadow-[inset_0_0_0_4px_#762ADA]'
                        : 'shadow-[inset_0_0_0_1px_#DBDFE9] hover:shadow-[inset_0_0_0_2px_#ae71fd]'
                    }`}
                  ></div>
                  Excel
                </div>
                <div
                  onClick={() => handleTypeChange('google')}
                  className="flex items-center text-[#252F4A] text-xs mr-[15px] cursor-pointer"
                >
                  <div
                    className={`w-[22px] h-[22px] rounded-full mr-1 ${
                      curType === 'google'
                        ? 'shadow-[inset_0_0_0_4px_#762ADA]'
                        : 'shadow-[inset_0_0_0_1px_#DBDFE9] hover:shadow-[inset_0_0_0_2px_#ae71fd]'
                    }`}
                  ></div>
                  Google Sheets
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
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}
