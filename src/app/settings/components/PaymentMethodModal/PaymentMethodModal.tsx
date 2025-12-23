import React from 'react';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import { LinkButton } from '@/shared/ui/link-button';
import styles from './PaymentMethodModal.module.scss';
import UMoneyIcon from '@/public/images/icons/UMoneyIcon';
import { ToastType } from '@/contexts/ToastContext/types';
import { useToast } from '@/contexts/ToastContext/ToastContext';

interface PaymentMethodModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PaymentMethodModal = ({ isOpen, onClose }: PaymentMethodModalProps) => {
  const { showToast } = useToast();
  const handleCardPayment = () => {
    window.open('https://yoomoney.ru', '_blank');
  };

  const handleInvoicePayment = () => {
    showToast('Функция в разработке', ToastType.Warning);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Выберите способ оплаты"
      closeOnOverlayClick={true}
      size="md"
      xVisible={true}
      customWidth={587}
    >
      <div className={styles.content}>
        <div className={styles.paymentOption}>
          <div className={styles.optionContent}>
            <div className={styles.optionTitle}>
              1. Оплата банковской картой через ЮMoney
              <UMoneyIcon />
            </div>
            <div className={styles.optionUMoneyBtn}>
              <LinkButton onClick={handleCardPayment} underlined>
                Ссылка на ЮMoney
              </LinkButton>
            </div>
          </div>
        </div>
        <div className={styles.paymentOption}>
          <div className={styles.optionContent}>
            <div className={styles.optionTitle}>2. Оплата по счёту</div>
            <div className={styles.optionCheckBtn}>
              <Button variant="secondary" size="md" onClick={handleInvoicePayment}>
                Сформировать счёт
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default PaymentMethodModal;
