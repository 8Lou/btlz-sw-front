'use client';

import React, { useState, useMemo, useId, forwardRef } from 'react';
import clsx from 'clsx';
import styles from './Input.module.scss';
import { Sizes } from '@/shared/types/enums';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: boolean;
  prefixIcon?: React.ReactNode;
  postfixIcon?: React.ReactNode;
  onPostfixIconClick?: () => void;
  size?: Sizes;
  errorMessage?: string;
}

type PasswordToggleProps = {
  isVisible?: boolean;
  onToggle?: () => void;
  disabled?: boolean;
};

const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  postfixIcon,
  onPostfixIconClick,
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

  const inputType = type === 'password' && postfixIcon ? (showPassword ? 'text' : 'password') : type;

  const renderedPostfixIcon = useMemo(() => {
    if (!postfixIcon) return null;

    const isPasswordInput = type === 'password';
    const isValidElement = React.isValidElement(postfixIcon);
    const hasCustomClickHandler = Boolean(onPostfixIconClick);

    if (isPasswordInput && isValidElement && !hasCustomClickHandler) {
      return React.cloneElement(
        postfixIcon as React.ReactElement<PasswordToggleProps>,
        {
          isVisible: showPassword,
          onToggle: () => setShowPassword(!showPassword),
          disabled,
        },
      );
    }

    if (hasCustomClickHandler) {
      if (isValidElement) {
        const element = postfixIcon as React.ReactElement<{ onClick?: () => void; disabled?: boolean }>;
        const isButton = element.type === 'button' || (element.props as { type?: string })?.type === 'button';
        
        if (isButton) {
          return React.cloneElement(element, {
            onClick: onPostfixIconClick,
            disabled,
          } as Partial<{ onClick: () => void; disabled: boolean }>);
        }
      }

      return (
        <button
          type="button"
          onClick={onPostfixIconClick}
          disabled={disabled}
          className={styles.postfixIconButton}
          tabIndex={-1}
        >
          {postfixIcon}
        </button>
      );
    }

    return postfixIcon;
  }, [postfixIcon, type, showPassword, disabled, onPostfixIconClick]);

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
        {renderedPostfixIcon && (
          <div className={styles.postfixIcon}>
            {renderedPostfixIcon}
          </div>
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
