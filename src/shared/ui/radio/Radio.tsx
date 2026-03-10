'use client';

import React from 'react';
import clsx from 'clsx';

interface RadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  disabled?: boolean;
}

const Radio = ({ label, disabled = false, className = '', checked, ...props }: RadioProps) => {
  const cursorClass = disabled ? 'cursor-not-allowed' : 'cursor-pointer';

  return (
    <label className={clsx('flex items-center gap-1.5', cursorClass)}>
      <div className="relative">
        <input {...props} type="radio" disabled={disabled} checked={checked} className="sr-only" />
        <div
          className={clsx(
            'w-5.5 h-5.5 rounded-full border-1 flex items-center justify-center transition-colors',
            checked
              ? 'border-[var(--color-primary-500)] bg-[var(--color-primary-500)]'
              : 'border-[var(--color-primary-500)] bg-white',
            cursorClass,
            className,
          )}
        >
          {checked && <div className="w-3 h-3 rounded-full bg-white" />}
        </div>
      </div>
      {label && (
        <span className={clsx('text-sm text-gray-700', disabled && 'opacity-50')}>{label}</span>
      )}
    </label>
  );
};

export default Radio;
