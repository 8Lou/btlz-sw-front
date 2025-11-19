'use client';

import React, { useState } from 'react';
import EyeIcon from '../../../../public/images/icons/EyeIcon';
import EyeSlashIcon from '../../../../public/images/icons/EyeSlashIcon';
import styles from './Input.module.scss';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  togglePassword?: boolean;
  error?: boolean;
  prefixIcon?: React.ReactNode;
  height?: number;
  withIcon?: boolean;
}

const Input = ({
  label,
  error,
  togglePassword = false,
  type,
  height,
  withIcon,
  prefixIcon,
  ...props
}: InputProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = togglePassword && type === 'password';
  const hasPrefixIcon = Boolean(prefixIcon);

  return (
    <div className={styles.inputContainer}>
      {label && <label className={styles.label}>{label}</label>}
      <input
        {...props}
        type={isPassword ? (showPassword ? 'text' : 'password') : type}
        className={`${styles.input} ${height ? styles.height : ''} ${error ? styles.error : ''} ${hasPrefixIcon ? styles.withPrefixIcon : ''} ${withIcon ? styles.withIcon : ''}`}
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
  );
};

export default Input;
