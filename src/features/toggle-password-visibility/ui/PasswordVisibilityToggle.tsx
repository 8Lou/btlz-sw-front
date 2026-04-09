'use client';

import React from 'react';
import EyeIcon from '@/icons/EyeIcon';
import EyeSlashIcon from '@/icons/EyeSlashIcon';

interface PasswordVisibilityToggleProps {
  isVisible?: boolean;
  onToggle?: () => void;
  disabled?: boolean;
}

export const PasswordVisibilityToggle: React.FC<PasswordVisibilityToggleProps> = ({
  isVisible = false,
  onToggle = () => {},
  disabled = false,
}) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-label={isVisible ? 'Скрыть пароль' : 'Показать пароль'}
      tabIndex={-1}
    >
      {isVisible ? (
        <EyeIcon color="var(--color-gray-500)" width={17} height={15} />
      ) : (
        <EyeSlashIcon color="var(--color-gray-500)" width={17} height={15} />
      )}
    </button>
  );
};
