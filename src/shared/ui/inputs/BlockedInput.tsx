import clsx from 'clsx';
import React from 'react';

interface Props {
  value?: React.ReactNode;
  className?: string;
}

export const BlockedInput = ({ value = '—', className }: Props) => (
    <div
      className={clsx(
        'w-full h-full flex items-center justify-center',
        'rounded-md border border-gray-300 bg-white text-gray-500',
        'select-none opacity-50',
        className,
      )}
    >
      {value}
    </div>
  )
