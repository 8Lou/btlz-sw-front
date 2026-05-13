'use client';

import React from 'react';
import clsx from 'clsx';
import Button from '@/shared/ui/button/Button';
import Spinner from '@/shared/ui/spinner/Spinner';

interface Props {
  title?: string;
  applyButtonLabel?: string;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  isLoading?: boolean;
}

export const DeleteConfirmPopoverContent = ({
  title = 'Удалить эту запись?',
  applyButtonLabel = 'Удалить',
  onClose,
  onConfirm,
  isLoading = false,
}: Props) => {
  const btnClass = 'w-full cursor-pointer justify-center font-medium';

  return (
    <div
      className={clsx(
        'box-border flex min-h-30! w-39.75 min-w-39.75 max-w-70 flex-col items-center p-4 text-center',
      )}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        className={clsx(
          'mb-2 w-full border-b border-b-gray-300 pb-2.25 text-xs font-medium text-gray-700',
        )}
      >
        {title}
      </div>
      <div className={clsx('flex w-full flex-col items-center justify-center gap-1.5')}>
        <Button
          size="xs"
          variant="ghost"
          className={clsx(btnClass, 'text-red-600')}
          disabled={isLoading}
          onClick={onConfirm}
        >
          {isLoading ? <Spinner /> : applyButtonLabel}
        </Button>
        <Button
          variant="ghost"
          size="xs"
          onClick={onClose}
          className={clsx(btnClass, 'text-gray-700')}
          disabled={isLoading}
        >
          Отменить
        </Button>
      </div>
    </div>
  );
}
