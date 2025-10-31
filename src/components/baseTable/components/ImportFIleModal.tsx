import React, { CSSProperties, Dispatch, SetStateAction, useRef, useState } from 'react';
import Modal from '@/shared/ui/modal/Modal';
import styles from './importModal.module.scss';
import ButtonNew from '@/components/baseTable/components/ButtonNew';
import FileDropDropdown, { ChildRef } from '@/components/baseTable/components/DropDown';
import { useBaseTableContext } from '@/components/baseTable/BaseTableContext';

interface PropTypes {
  isOpen: boolean;
  onClose: Dispatch<SetStateAction<boolean>>;
}

const modalStyles = {
  position: 'absolute',
  top: 10,
  right: 10,
  width: '500px',
  height: '100%',
} as CSSProperties;

const excelTemplateUrl = '/unit_add_new_items_example.xlsx';
const googleTemplateUrl =
  'https://docs.google.com/spreadsheets/d/1kyd3hz5z3x8UtmVyFA8exWsOg9nELGcxkvzrge7Eyns/edit?gid=0#gid=0';

const ImportFIleModal = ({ isOpen, onClose }: PropTypes) => {
  const closeModal = () => {
    onClose(false);
  };
  const [curType, setCurType] = useState<string>('excel');
  const { importUnitData } = useBaseTableContext();

  const childRef = useRef<ChildRef>(null);

  const handleClick = () => {
    if (childRef.current) {
      if (curType === 'excel') {
        childRef.current.handleFileImport();
      }
      if (curType === 'google') {
        childRef.current.handleImportFromGoogleSheet();
      }
    }
  };

  const modalheader = (
    <div className={styles.modalImportHeader}>
      <div className={styles.buttons}>
        <ButtonNew style={{ marginRight: 8 }} onClick={closeModal} variant="outline">
          Отмена
        </ButtonNew>
        <ButtonNew onClick={handleClick} variant="primary">
          Сохранить
        </ButtonNew>
      </div>
    </div>
  );

  return (
    <Modal
      size={'sm'}
      forceStyles={modalStyles}
      title={'Добавление товара'}
      isOpen={isOpen}
      onClose={closeModal}
      additionalHeader={modalheader}
    >
      <div className={styles.importModal}>
        <div className={styles.content}>
          <div className={styles.text}>
            <p>
              Для успешного импорта данных из Excel или Google Таблиц, используйте наш{' '}
              <a
                href={googleTemplateUrl}
                className="text-blue-600 underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                шаблон Google Таблиц
              </a>{' '}
              или{' '}
              <a href={excelTemplateUrl} className="text-blue-600 underline" download>
                скачайте шаблон Excel
              </a>
              .
            </p>
          </div>
          {/**/}
          <div className={styles.choiceType}>
            <div className={styles.radioButtons}>
              <div className={styles.title}>Выберите тип файла</div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div
                  onClick={() => setCurType('excel')}
                  className={`${styles.radio} ${curType === 'excel' ? styles.active : ''}`}
                >
                  <div className={styles.icon}></div>
                  Excel
                </div>
                <div
                  onClick={() => setCurType('google')}
                  className={`${styles.radio} ${curType === 'google' ? styles.active : ''}`}
                >
                  <div className={styles.icon}></div>
                  Google Sheets
                </div>
              </div>
            </div>
          </div>
          {/**/}
          <div className={styles.dropDown}>
            <FileDropDropdown
              ref={childRef}
              onClose={() => null}
              onImport={importUnitData}
              importType={curType}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ImportFIleModal;
