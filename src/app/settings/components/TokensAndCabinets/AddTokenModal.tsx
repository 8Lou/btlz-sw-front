import React, { ChangeEvent, KeyboardEvent, useState, useCallback, useMemo } from 'react';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import Radio from '@/shared/ui/radio/Radio';
import Textarea from '@/shared/ui/textarea/Textarea';
import styles from './TokensAndCabinets.module.scss';
import { InstructionButton } from '@/shared/ui/instruction-button/InstructionButton';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { addWbCabinetToken } from '@/api/api';
import { ToastType } from '@/contexts/ToastContext/types';
import ToastContainer from '@/shared/ui/toast/ToastContainer';
import SpinnerGap from '@/public/images/icons/SpinnerGap';

interface AddTokenModalProps {
  isOpen: boolean;
  selectedMarketplace: string;
  onSelectMarketplace: (value: string) => void;
  tokenValue: string;
  onTokenChange: (value: string) => void;
  error?: boolean;
  workspaceId: string;
  canManageTokens: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

const AddTokenModal = ({
  isOpen,
  selectedMarketplace,
  onSelectMarketplace,
  tokenValue,
  onTokenChange,
  error,
  workspaceId,
  canManageTokens,
  onSuccess,
  onClose,
}: AddTokenModalProps) => {
  const { showToast, toasts } = useToast({ isShortVariant: true });
  const [loading, setLoading] = useState(false);

  const modalToasts = useMemo(() => {
    return toasts.filter((t) => t.isShortVariant === true);
  }, [toasts]);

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

  const handleSubmit = useCallback(async () => {
    if (!canManageTokens) {
      showToast('Недостаточно прав', ToastType.Error);
      return;
    }
    if (!tokenValue) {
      showToast('Введите пожалуйста токен', ToastType.Error);
      return;
    }
    if (!workspaceId) {
      showToast('Ошибка id пространства', ToastType.Error);
      return;
    }
    try {
      setLoading(true);
      const marketplace = selectedMarketplace === 'option1' ? 'Wildberries' : 'Ozon';
      await addWbCabinetToken(tokenValue, workspaceId, marketplace);
      showToast('Токен успешно добавлен', ToastType.Access);
      onClose();
      onTokenChange('');
      onSuccess();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Ошибка', ToastType.Error);
    } finally {
      setLoading(false);
    }
  }, [canManageTokens, tokenValue, workspaceId, selectedMarketplace, showToast, onClose, onTokenChange, onSuccess]);

  return (
    <Modal
      isOpen={isOpen}
      additionalButtonsTop={
        <div className={styles.modalActions}>
          <div className={styles.modalActionsClose}>
            <Button size="sm" variant="outline" onClick={onClose}>
              Отмена
            </Button>
          </div>
          <div className={styles.modalActionsAdd}>
            <Button size="sm" variant="primary" onClick={handleSubmit}>
              {loading ? <SpinnerGap width={14} height={14} /> : 'Подключить'}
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
            label="Ozon"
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
          <div className={styles.toastWrapper}>
            <ToastContainer toasts={modalToasts} />
          </div>
        </div>
        <div className={styles.btnInfo}>
          <InstructionButton
            buttonText="Где взять токен"
            modalImageSrc="/images/info.png"
            className={styles.tokenHelpButton}
            disabled={loading}
          />
        </div>
      </div>
    </Modal>
  );
};

export default AddTokenModal;

