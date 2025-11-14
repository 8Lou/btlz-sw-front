import React, { Dispatch, SetStateAction } from 'react';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import WarningIcon from '@/public/images/icons/WarningIcon';
import styles from './ConfirmAddNewUserModal.module.scss';

interface PropTypes {
  isOpen: boolean;
  onClose: Dispatch<SetStateAction<boolean>>;
}


const ConfirmAddNewUserModal = ({ isOpen, onClose }: PropTypes) => {

  const closeModal = () => onClose(false);

  return (
    <Modal
      size="md"
      title=""
      isOpen={isOpen}
    >
      <div className={styles.popup}>
        <WarningIcon/>
        <div className={styles.popupTitle}>
          Подтвердите передачу прав владельца
        </div>
        <div className={styles.popupSubTitle}>
          Вы собираете передать права пользователю maxmax@gmail.com.
          Данное действие не обратимо
        </div>
        <div className={styles.popupButtons}>
          <Button variant="primary">
            Подтвердить
          </Button>
          <Button variant="outline" onClick={closeModal}>
            Отмена
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmAddNewUserModal;