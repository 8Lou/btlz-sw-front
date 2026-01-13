import React, { useState, useCallback, useEffect, useMemo, ChangeEvent } from 'react';
import { createPortal } from 'react-dom';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import Textarea from '@/shared/ui/textarea/Textarea';
import Radio from '@/shared/ui/radio/Radio';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import SpinnerGap from '@/public/images/icons/SpinnerGap';

const MAX_GROUP_NAME_LENGTH = 100;
const MIN_GROUP_NAME_LENGTH = 1;

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CreateGroupModal = ({ isOpen, onClose, onSuccess }: CreateGroupModalProps) => {
  const { showToast } = useToast();
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMarketplace, setSelectedMarketplace] = useState('option1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const resetForm = useCallback(() => {
    setGroupName('');
    setDescription('');
    setSelectedMarketplace('option1');
    setError(false);
    setErrorMessage('');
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

  const handleTextareaChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(event.target.value);
  };

  const validateForm = (): boolean => {
    const trimmedName = groupName.trim();
    
    if (!trimmedName) {
      setError(true);
      setErrorMessage('Group name is required');
      showToast('Введите название группы', ToastType.Error);
      return false;
    }

    if (trimmedName.length < MIN_GROUP_NAME_LENGTH) {
      setError(true);
      setErrorMessage(`Group name must be at least ${MIN_GROUP_NAME_LENGTH} character`);
      showToast(`Название группы должно содержать минимум ${MIN_GROUP_NAME_LENGTH} символ`, ToastType.Error);
      return false;
    }

    if (trimmedName.length > MAX_GROUP_NAME_LENGTH) {
      setError(true);
      setErrorMessage(`Group name must not exceed ${MAX_GROUP_NAME_LENGTH} characters`);
      showToast(`Название группы не должно превышать ${MAX_GROUP_NAME_LENGTH} символов`, ToastType.Error);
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
      
      // TODO: Implement API call when backend is ready
      // await createWorkspace({ 
      //   name: groupName.trim(), 
      //   description: description.trim(), 
      //   marketplace: selectedMarketplace 
      // });
      
      showToast('Группа успешно создана', ToastType.Access);
      onClose();
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Ошибка создания группы';
      setError(true);
      setErrorMessage(errorMsg);
      showToast(errorMsg, ToastType.Error);
    } finally {
      setLoading(false);
    }
  }, [groupName, description, selectedMarketplace, showToast, onClose, onSuccess]);

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  const modalContent = useMemo(() => (
    <Modal
      isOpen={isOpen}
      additionalButtonsTop={
        <div className="flex justify-end gap-2">
          <div className="w-[77px]">
            <Button size="sm" variant="outline" onClick={handleClose}>
              Отмена
            </Button>
          </div>
          <div className="w-[99px]">
            <Button size="sm" variant="primary" onClick={handleSubmit} disabled={loading}>
              {loading ? <SpinnerGap width={14} height={14} /> : 'Подключить'}
            </Button>
          </div>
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
          error={error}
          errorMessage={errorMessage}
          disabled={loading}
          maxLength={MAX_GROUP_NAME_LENGTH}
        />
        <Textarea
          value={description}
          onChange={handleTextareaChange}
          placeholder="Введите описание группы (необязательно)"
          rows={4}
          disabled={loading}
        />
      </div>
    </Modal>
  ), [isOpen, loading, groupName, description, selectedMarketplace, error, errorMessage, handleClose, handleSubmit, handleInputChange, handleTextareaChange]);

  if (typeof window !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
};

export default CreateGroupModal;
