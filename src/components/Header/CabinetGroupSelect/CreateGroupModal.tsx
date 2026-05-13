import React, { useState, useCallback, useEffect, useMemo, ChangeEvent } from 'react';
import { createPortal } from 'react-dom';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import Textarea from '@/shared/ui/textarea/Textarea';
import Radio from '@/shared/ui/radio/Radio';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import SpinnerGap from '@/icons/SpinnerGap';
import { initializeWbCabinetToken } from '@/api/api';

const MAX_GROUP_NAME_LENGTH = 100;
const MIN_GROUP_NAME_LENGTH = 1;

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (workspaceId?: number | null) => void;
}

const CreateGroupModal = ({ isOpen, onClose, onSuccess }: CreateGroupModalProps) => {
  const { showToast } = useToast();
  const [groupName, setGroupName] = useState('');
  const [token, setToken] = useState('');
  const [selectedMarketplace, setSelectedMarketplace] = useState('option1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [tokenError, setTokenError] = useState(false);
  const [tokenErrorMessage, setTokenErrorMessage] = useState('');

  const resetForm = useCallback(() => {
    setGroupName('');
    setToken('');
    setSelectedMarketplace('option1');
    setError(false);
    setErrorMessage('');
    setTokenError(false);
    setTokenErrorMessage('');
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen, resetForm]);

  const handleInputChange = (value: string) => {
    if (value.length > MAX_GROUP_NAME_LENGTH) {
      return;
    }

    setGroupName(value);
    setError(false);
    setErrorMessage('');
  };

  const handleTokenChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const pastedText = e.target.value.replace(/\s/g, '');

    setToken(pastedText);
    setTokenError(false);
    setTokenErrorMessage('');
  };

  const handleTokenPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text/plain').replace(/\s/g, '');

    setToken(pastedText);
    setTokenError(false);
    setTokenErrorMessage('');
  };

  const validateForm = (): boolean => {
    const trimmedName = groupName.trim();
    const trimmedToken = token.trim();

    if (!trimmedToken) {
      setTokenError(true);
      setTokenErrorMessage('Введите токен');
      showToast('Введите токен', ToastType.Error);

      return false;
    }

    if (trimmedName && trimmedName.length < MIN_GROUP_NAME_LENGTH) {
      setError(true);
      setErrorMessage(`Group name must be at least ${MIN_GROUP_NAME_LENGTH} character`);
      showToast(
        `Название группы должно содержать минимум ${MIN_GROUP_NAME_LENGTH} символ`,
        ToastType.Error,
      );

      return false;
    }

    if (trimmedName && trimmedName.length > MAX_GROUP_NAME_LENGTH) {
      setError(true);
      setErrorMessage(`Group name must not exceed ${MAX_GROUP_NAME_LENGTH} characters`);
      showToast(
        `Название группы не должно превышать ${MAX_GROUP_NAME_LENGTH} символов`,
        ToastType.Error,
      );

      return false;
    }

    return true;
  };

  const handleSubmit = useCallback(async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const marketplace = selectedMarketplace === 'option1' ? 'Wildberries' : 'Ozon';
      const workspaceName = groupName.trim() || undefined;

      const response = await initializeWbCabinetToken<{
        wbCabinet?: {
          workspaceId?: number;
        };
      }>(token.trim(), { workspaceName, marketplace });

      const newWorkspaceId = response?.wbCabinet?.workspaceId ?? null;

      showToast('Группа успешно создана', ToastType.Access);
      onClose();

      if (onSuccess) {
        onSuccess(newWorkspaceId ?? null);
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Ошибка создания группы';

      setTokenError(true);
      setTokenErrorMessage(errorMsg);
      showToast(errorMsg, ToastType.Error);
    } finally {
      setLoading(false);
    }
  }, [token, groupName, selectedMarketplace, showToast, onClose, onSuccess]);

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  const modalContent = useMemo(
    () => (
      <Modal
        isOpen={isOpen}
        additionalButtonsTop={
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={handleClose}>
              Отмена
            </Button>
            <Button size="sm" variant="primary" onClick={handleSubmit} disabled={loading}>
              {loading ? <SpinnerGap width={14} height={14} /> : 'Подключить'}
            </Button>
          </div>
        }
        contentClassName="p-6 flex flex-col gap-2"
        title="Создать группу кабинетов"
        onClose={handleClose}
      >
        <div className="flex flex-col gap-6 w-full">
          <div className="flex justify-start gap-4">
            <Radio
              id="option1"
              name="marketplace"
              value="option1"
              label="Wildberries"
              checked={selectedMarketplace === 'option1'}
              onChange={(event) => setSelectedMarketplace(event.target.value)}
            />
            <Radio
              id="option2"
              name="marketplace"
              value="option2"
              label="Ozon"
              checked={selectedMarketplace === 'option2'}
              onChange={(event) => setSelectedMarketplace(event.target.value)}
              disabled
            />
          </div>
          <Input
            label="Название кабинета"
            value={groupName}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="Использовать дефолтное название из API"
            errorMessage={errorMessage}
            disabled={loading}
            maxLength={MAX_GROUP_NAME_LENGTH}
          />
          <div>
            <Textarea
              error={tokenError}
              placeholder="Введите токен"
              value={token}
              onChange={handleTokenChange}
              rows={4}
              required
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Tab' || e.key === 'Enter') {
                  e.preventDefault();
                }
              }}
              onPaste={handleTokenPaste}
            />
            {tokenErrorMessage && (
              <div className="text-sm text-danger mt-1" role="alert">
                {tokenErrorMessage}
              </div>
            )}
          </div>
        </div>
      </Modal>
    ),
    [
      isOpen,
      loading,
      groupName,
      token,
      selectedMarketplace,
      error,
      errorMessage,
      tokenError,
      tokenErrorMessage,
      handleClose,
      handleSubmit,
      handleInputChange,
      handleTokenChange,
      handleTokenPaste,
    ],
  );

  if (typeof window !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
};

export default CreateGroupModal;
