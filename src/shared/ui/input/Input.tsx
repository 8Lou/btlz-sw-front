'use client';

import React, { useState } from 'react';
import clsx from 'clsx';
import EyeIcon from '../../../../public/images/icons/EyeIcon';
import EyeSlashIcon from '../../../../public/images/icons/EyeSlashIcon';
import styles from './Input.module.scss';

type InputSize = 'sm' | 'md' | 'lg';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  togglePassword?: boolean;
  error?: boolean;
  prefixIcon?: React.ReactNode;
  withIcon?: boolean;
  size?: InputSize;
}

const Input = ({
  label,
  error,
  togglePassword = false,
  type,
  withIcon,
  prefixIcon,
  size = 'md',
  ...props
}: InputProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = togglePassword && type === 'password';
  const hasPrefixIcon = Boolean(prefixIcon);

  return (
    <div className={styles.inputContainer}>
      {label && <label className={styles.label}>{label}</label>}
      <div className={styles.field}>
        <input
          {...props}
          type={isPassword ? (showPassword ? 'text' : 'password') : type}
          className={clsx(
            styles.input,
            size === 'sm' && styles.sizeSm,
            size === 'md' && styles.sizeMd,
            size === 'lg' && styles.sizeLg,
            error && styles.error,
            hasPrefixIcon && styles.withPrefixIcon,
          withIcon && !hasPrefixIcon && styles.withIcon,
          )}
        />
        {hasPrefixIcon && <div className={styles.prefixIcon}>{prefixIcon}</div>}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className={styles.toggleButton}
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeIcon color="#99A1B7" width={17} height={15} />
            ) : (
              <EyeSlashIcon color="#99A1B7" width={17} height={15} />
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default Input;
