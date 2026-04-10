'use client';

import clsx from 'clsx';
import React from 'react';
import Spinner from '@/shared/ui/spinner/Spinner';

type Props = {
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  isLoading?: boolean;
  headerText?: string;
};

export function MonthPlanDeleteConfirmPopoverContent({
  onClose,
  onConfirm,
  isLoading = false,
  headerText = 'Удалить эту запись?',
}: Props) {
  const actionHover = 'transition-colors hover:bg-primary-500/20';

  return (
    <div
      className={clsx('isolate box-border flex w-full flex-col items-center p-0')}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className={clsx('flex min-h-30 w-39.75 min-w-39.75 flex-col items-stretch gap-1 p-2')}>
        <div
          className={clsx(
            'box-border flex h-8 w-full shrink-0 items-center justify-center gap-2.5 border-b border-gray-300 px-2.5',
          )}
        >
          <p
            className={clsx(
              'text-center font-sans text-xs font-medium leading-[1.2] text-gray-700',
            )}
          >
            {headerText}
          </p>
        </div>
        <button
          type="button"
          disabled={isLoading}
          onClick={() => void onConfirm()}
          className={clsx(
            'box-border flex h-8 w-full shrink-0 items-center justify-center gap-2.5 rounded-lg px-2.5 font-sans text-xs font-medium leading-[1.2] text-danger disabled:cursor-not-allowed disabled:opacity-50',
            actionHover,
          )}
        >
          {isLoading ? <Spinner /> : 'Удалить'}
        </button>
        <button
          type="button"
          disabled={isLoading}
          onClick={onClose}
          className={clsx(
            'isolate box-border flex h-8 w-full shrink-0 items-center justify-center gap-2.5 rounded-lg px-2.5 font-sans text-xs font-medium leading-[1.2] text-gray-700 disabled:cursor-not-allowed disabled:opacity-50',
            actionHover,
          )}
        >
          Отменить
        </button>
      </div>
    </div>
  );
}
