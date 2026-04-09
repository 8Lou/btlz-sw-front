'use client';

import React from 'react';

const CHECKBOX_STYLES = {
  disabled: 'border-gray-300 bg-gray-200 cursor-not-allowed',
  light:
    'border-[var(--color-primary-500)] bg-white cursor-pointer hover:border-[var(--color-primary-500)]',
  checked: 'border-[var(--color-primary-500)] bg-[var(--color-primary-500)] cursor-pointer',
  default: 'border-primary-500 bg-white cursor-pointer hover:border-[var(--color-primary-500)]',
} as const;

interface CheckboxProps {
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  variant?: 'default' | 'light';
}

const Checkbox = ({
  disabled = false,
  checked = false,
  indeterminate = false,
  onChange,
  size = 'md',
  className = '',
  variant = 'default',
}: CheckboxProps) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!disabled && onChange) {
      onChange(!checked);
    }
  };

  const sizeClasses = {
    sm: 'w-4.5 h-4.5',
    md: 'w-5.5 h-5.5',
    lg: 'w-6.5 h-6.5',
  };

  const iconSizes = {
    sm: { checkWidth: 10, checkHeight: 8, minusWidth: 10 },
    md: { checkWidth: 12, checkHeight: 10, minusWidth: 12 },
    lg: { checkWidth: 14, checkHeight: 12, minusWidth: 14 },
  };

  const currentIconSize = iconSizes[size];
  const isLightVariant = variant === 'light';

  const checkboxStyles = disabled
    ? CHECKBOX_STYLES.disabled
    : isLightVariant
      ? CHECKBOX_STYLES.light
      : checked || indeterminate
        ? CHECKBOX_STYLES.checked
        : CHECKBOX_STYLES.default;

  const getCheckmarkColor = () => {
    if (disabled) return 'var(--color-gray-500)';
    if (isLightVariant) return 'var(--color-primary-500)';
    return 'white';
  };

  return (
    <div
      data-skip-table-cell-selection
      onClick={handleClick}
      className={`${sizeClasses[size]} rounded-md border flex items-center justify-center transition-colors opacity-100 ${checkboxStyles} ${className}`}
    >
      {!disabled && checked && !indeterminate && (
        <svg
          width={currentIconSize.checkWidth}
          height={currentIconSize.checkHeight}
          viewBox="0 0 12 10"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M1 5L4.5 8.5L11 1"
            stroke={getCheckmarkColor()}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {!disabled && indeterminate && (
        <svg
          width={currentIconSize.minusWidth}
          height="2"
          viewBox="0 0 12 2"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M1 1H11" stroke={getCheckmarkColor()} strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
      {disabled && (checked || indeterminate) && (
        <svg
          width={currentIconSize.checkWidth}
          height={currentIconSize.checkHeight}
          viewBox="0 0 12 10"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M1 5L4.5 8.5L11 1"
            stroke="var(--color-gray-500)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
};

export default Checkbox;
