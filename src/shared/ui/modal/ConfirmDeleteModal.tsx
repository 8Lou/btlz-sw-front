import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import Spinner from '@/shared/ui/spinner/Spinner';
import React from 'react';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  isLoading?: boolean;
  count?: number;
  title?: string;
  description?: string;
  cancelLabel?: string;
}

export default function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  count,
  title = 'Подтверждение удаления',
  description = 'Вы уверены, что хотите удалить выбранные элементы? Это действие нельзя будет отменить.',
  cancelLabel = 'Отмена',
}: ConfirmDeleteModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="p-4">
        <p className="text-gray-600 mb-6">
          {description}
          {typeof count === 'number' && count > 0 && <> ({count})</>}
        </p>
        <div className="flex justify-end gap-4">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            className="cursor-pointer bg-red-600 hover:bg-red-700"
            disabled={isLoading}
            onClick={onConfirm}
          >
            {isLoading ? <Spinner /> : 'Удалить'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
