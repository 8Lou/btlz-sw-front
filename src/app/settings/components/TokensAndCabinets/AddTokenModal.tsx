import React, { ChangeEvent, KeyboardEvent } from 'react';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import Spinner from '@/shared/ui/spinner/Spinner';
import Radio from '@/shared/ui/radio/Radio';
import Textarea from '@/shared/ui/textarea/Textarea';
import styles from './TokensAndCabinets.module.scss';

interface AddTokenModalProps {
  isOpen: boolean;
  selectedMarketplace: string;
  onSelectMarketplace: (value: string) => void;
  tokenValue: string;
  onTokenChange: (value: string) => void;
  error?: boolean;
  loading?: boolean;
  onSubmit: () => void;
  onClose: () => void;
}

const AddTokenModal = ({
  isOpen,
  selectedMarketplace,
  onSelectMarketplace,
  tokenValue,
  onTokenChange,
  error,
  loading,
  onSubmit,
  onClose,
}: AddTokenModalProps) => {
  const handleTextareaChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onTokenChange(event.target.value.replace(/\s/g, ''));
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === ' ') {
      event.preventDefault();
    }
  };

  const handleTextareaPaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    const text = event.clipboardData.getData('text').replace(/\s/g, '');
    onTokenChange(`${tokenValue}${text}`);
  };

  return (
    <Modal
      isOpen={isOpen}
      additionalButtonsTop={
        <div className={styles.modalActions}>
          <div className={styles.modalActionsClose}>
            <Button variant="outline" onClick={onClose}>
              Отмена
            </Button>
          </div>
          <div className={styles.modalActionsAdd}>
            <Button variant="primary" onClick={onSubmit}>
              {loading ? <Spinner /> : 'Добавить'}
            </Button>
          </div>
        </div>
      }
      contentClassName={styles.contentClassName}
      title="Новый токен"
    >
      <div className={styles.modalContent}>
        <div className={styles.radioGroup}>
          <Radio
            id="option1"
            name="choice"
            value="option1"
            label="Wildberries"
            checked={selectedMarketplace === 'option1'}
            onChange={(event) => onSelectMarketplace(event.target.value)}
          />
          <Radio
            id="option2"
            name="choice"
            value="option2"
            label="OZON"
            checked={selectedMarketplace === 'option2'}
            onChange={(event) => onSelectMarketplace(event.target.value)}
            disabled
          />
        </div>
        <div className={styles.modalField}>
          <Textarea
            error={error}
            placeholder="Введите токен"
            value={tokenValue}
            onChange={handleTextareaChange}
            rows={4}
            required
            onKeyDown={handleTextareaKeyDown}
            onPaste={handleTextareaPaste}
          />
        </div>
      </div>
    </Modal>
  );
};

export default AddTokenModal;

