'use client';

import React, { useState, useMemo, useId, forwardRef } from 'react';
import clsx from 'clsx';
import EyeIcon from '../../../../public/images/icons/EyeIcon';
import EyeSlashIcon from '../../../../public/images/icons/EyeSlashIcon';
import styles from './Input.module.scss';
import { Sizes } from '@/shared/types/enums';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: boolean;
  prefixIcon?: React.ReactNode;
  postfixIcon?: boolean;
  size?: Sizes;
  errorMessage?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  postfixIcon,
  type,
  prefixIcon,
  size = Sizes.Md,
  errorMessage,
  disabled,
  id,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorMessageId = errorMessage ? `${inputId}-error` : undefined;

  const sizeClass = useMemo(() => {
    if (size === Sizes.Sm) {
      return prefixIcon ? styles.sizeSmWithPrefixIcon : styles.sizeSm;
    }
    if (size === Sizes.Md) {
      return prefixIcon ? styles.sizeMdWithPrefixIcon : styles.sizeMd;
    }
    if (size === Sizes.Lg) {
      return prefixIcon ? styles.sizeLgWithPrefixIcon : styles.sizeLg;
    }
    return styles.sizeMd;
  }, [size, prefixIcon]);

  const inputType = postfixIcon ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={styles.inputWrapper}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      <div className={clsx(styles.inputContainer, error && styles.error)}>
        {prefixIcon && (
          <div
            className={clsx(
              styles.prefixIcon,
              size === Sizes.Sm && styles.prefixIconSizeSm,
              size === Sizes.Md && styles.prefixIconSizeMd,
              size === Sizes.Lg && styles.prefixIconSizeLg,
            )}
          >
            {prefixIcon}
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(styles.input, sizeClass)}
          type={inputType}
          disabled={disabled}
          aria-invalid={error}
          aria-describedby={errorMessageId}
          {...props}
        />
        {postfixIcon && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={disabled}
            aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
            className={clsx(
              styles.postfixIcon,
              size === Sizes.Sm && styles.postfixIconSizeSm,
              size === Sizes.Md && styles.postfixIconSizeMd,
              size === Sizes.Lg && styles.postfixIconSizeLg,
            )}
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
      {errorMessage && (
        <div id={errorMessageId} className={styles.errorMessage} role="alert">
          {errorMessage}
        </div>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
