import React, { CSSProperties, Dispatch, SetStateAction } from 'react';
import { FileImportModal } from '@/widgets/file-import';
import { useBaseTableContext } from '@/components/baseTable/BaseTableContext';

interface PropTypes {
  isOpen: boolean;
  onClose: Dispatch<SetStateAction<boolean>>;
}

const modalStyles = {
  position: 'fixed',
  top: '12px',
  right: '12px',
  bottom: '12px',
  width: '454px',
  height: 'calc(100vh - 24px)',
  maxHeight: 'calc(100vh - 24px)',
  zIndex: 1000,
} as CSSProperties;

const excelTemplateUrl = process.env.NEXT_PUBLIC_EXAMPLE_UNIT_IMPORT_EXPORT_FILE;
const googleTemplateUrl = process.env.NEXT_PUBLIC_EXAMPLE_UNIT_IMPORT_EXPORT_URL;

const ImportFileModal = ({ isOpen, onClose }: PropTypes) => {
  const { importUnitData } = useBaseTableContext();

  return (
    <FileImportModal
      isOpen={isOpen}
      onClose={() => onClose(false)}
      onImport={importUnitData}
      title="Добавление товара"
      excelTemplateUrl={excelTemplateUrl}
      googleTemplateUrl={googleTemplateUrl}
      forceStyles={modalStyles}
    />
  );
};

export default ImportFileModal;
