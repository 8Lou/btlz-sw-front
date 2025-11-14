import React, { CSSProperties, Dispatch, SetStateAction } from 'react';
import Modal from '@/shared/ui/modal/Modal';
import styles from '@/app/settings/components/TokensAndCabinets/TokensAndCabinets.module.scss';
import Button from '@/shared/ui/button/Button';
import { Select } from '@/shared/ui/select/Select';
import Input from '@/shared/ui/input/Input';

const modalStyles = {
  position: 'absolute',
  top: 10,
  right: 10,
  width: '500px',
  height: '100%',
} as CSSProperties;

interface PropTypes {
  isOpen: boolean;
  onClose: Dispatch<SetStateAction<boolean>>;
  setOpenModalConfirmAddUser: Dispatch<SetStateAction<boolean>>;
}


const AddNewUserModal = ({ isOpen, onClose, setOpenModalConfirmAddUser }: PropTypes) => {

  const closeModal = () => onClose(false);

  return (
    <Modal
      forceStyles={modalStyles}
      size="md"
      title="Новый пользователь"
      isOpen={isOpen}
      additionalButtonsTop={
        <div className={styles.modalActions}>
          <div className={styles.modalActionsClose}>
            <Button variant="outline" onClick={closeModal}>
              Отмена
            </Button>
          </div>
          <div className={styles.modalActionsAdd}>
            <Button
              variant="primary"
              onClick={() => {
                onClose(false);
                setOpenModalConfirmAddUser(true);
              }}
            >
              Сохранить
            </Button>
          </div>
        </div>
      }
    >
      <div className={styles.contentClassName}>
        <Input placeholder="Введите email" label="Введите email нового пользователя" />
        <Select
          placeholder="Выберите роль"
          value="Роль"
          onChange={() => {}}
          options={['Роль']}
          label="Роль"
        />
        <Select
          placeholder="Выберите кабинет"
          value="Все"
          onChange={() => {}}
          options={['Все']}
          label="Кабинеты"
        />
        <Select
          placeholder="Выберите разделы"
          value="Все"
          onChange={() => {}}
          options={['Все']}
          label="Разделы"
        />
        <Select
          placeholder="Выберите SKU"
          value="Все"
          onChange={() => {}}
          options={['Все']}
          label="SKU"
        />
      </div>
    </Modal>
  );
};

export default AddNewUserModal;