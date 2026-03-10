import React from 'react';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import styles from './TokensAndCabinets.module.scss';

interface DeleteTokenModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteTokenModal = ({ isOpen, onClose, onConfirm }: DeleteTokenModalProps) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title="Деактивировать токен"
    contentClassName={styles.contentClassName}
  >
    <div className={styles.modalContent}>
      <p className={styles.modalText}>
        Вы уверены, что хотите деактивировать этот токен? Это действие нельзя отменить.
      </p>
      <div className={styles.modalActions}>
        <Button variant="outline" onClick={onClose}>
          Отмена
        </Button>
        <Button variant="primary" onClick={onConfirm} className={styles.deleteButtonRed}>
          Деактивировать
        </Button>
      </div>
    </div>
  </Modal>
);

export default DeleteTokenModal;
