'use client';

import clsx from 'clsx';
import React, { type MouseEvent } from 'react';
import DeleteTrashMenuIcon from '@/shared/ui/icons/DeleteTrashMenuIcon';

export type Props = {
  onDeleteClick: (event: MouseEvent<HTMLButtonElement>) => void;
  label?: string;
  className?: string;
};

export function PopoverDeleteMenuContent({ onDeleteClick, label = 'Удалить', className }: Props) {
  return (
    <div
      className={clsx(
        'box-border flex w-29 min-w-29 flex-col',
        'items-stretch gap-1 p-2',
        className,
      )}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className={clsx(
          'isolate flex h-8 min-h-8 w-full cursor-pointer flex-row items-center gap-2.5',
          'border-0 bg-transparent px-2.5 font-sans font-medium leading-[1.2]',
          'text-gray-700 text-left text-xs',
        )}
        onClick={onDeleteClick}
      >
        <DeleteTrashMenuIcon
          className={clsx('h-5 w-5 shrink-0 text-primary-500')}
          width={20}
          height={20}
        />
        {label}
      </button>
    </div>
  );
}
