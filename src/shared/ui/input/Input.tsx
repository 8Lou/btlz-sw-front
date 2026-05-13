'use client';

import React, { useState, useMemo, useId } from 'react';
import clsx from 'clsx';

type InputSize = 'sm' | 'md' | 'lg';

interface SizeConfig {
  input: string;
  inputWithPrefix: string;
  prefixIcon: string;
  postfixIcon: string;
}

const DISABLED_CLASSES =
  'disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed disabled:border-gray-200';
const FOCUS_CLASSES =
  'focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20';
const TRANSITION_CLASSES = 'transition-all duration-200 ease-in-out';

const BASE_INPUT_CLASSES = [
  'w-full border border-gray-300 rounded-md bg-white',
  'text-sm text-gray-900 placeholder-gray-500',
  'outline-none',
  TRANSITION_CLASSES,
  FOCUS_CLASSES,
  DISABLED_CLASSES,
];

const CONTAINER_CLASSES = [
  'relative flex items-center w-full',
  'border border-gray-300 rounded-md',
  TRANSITION_CLASSES,
  'focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20',
  'has-[:disabled]:bg-gray-100 has-[:disabled]:border-gray-200',
];

const ERROR_CLASSES = 'border-red-500 focus-within:border-red-500 focus-within:ring-red-500/20';

const SIZE_CLASSES: Record<InputSize, SizeConfig> = {
  sm: {
    input: 'h-8 px-3 text-sm',
    inputWithPrefix: 'h-8 pl-0 pr-3 text-sm',
    prefixIcon: 'ml-3 mr-1',
    postfixIcon: 'mr-3',
  },
  md: {
    input: 'h-10 px-3 text-sm',
    inputWithPrefix: 'h-10 pl-0 pr-3 text-sm',
    prefixIcon: 'ml-3 mr-1.5',
    postfixIcon: 'mr-3',
  },
  lg: {
    input: 'h-12 px-4 text-base',
    inputWithPrefix: 'h-12 pl-0 pr-4 text-base',
    prefixIcon: 'ml-4 mr-1.5',
    postfixIcon: 'mr-4',
  },
};

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: boolean;
  prefixIcon?: React.ReactNode;
  postfixIcon?: React.ReactNode;
  onPostfixIconClick?: () => void;
  size?: InputSize;
  errorMessage?: string;
}

type PasswordToggleProps = {
  isVisible?: boolean;
  onToggle?: () => void;
  disabled?: boolean;
};

const Input: React.FC<InputProps> = ({
  label,
  error,
  postfixIcon,
  onPostfixIconClick,
  type,
  prefixIcon,
  size = 'md',
  errorMessage,
  disabled,
  id,
  className,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorMessageId = errorMessage ? `${inputId}-error` : undefined;

  const isError = error || Boolean(errorMessage);
  const sizeConfig = SIZE_CLASSES[size];
  const hasIcons = Boolean(prefixIcon || postfixIcon);
  const inputType =
    type === 'password' && postfixIcon ? (showPassword ? 'text' : 'password') : type;

  const renderedPostfixIcon = useMemo(() => {
    if (!postfixIcon) return null;

    const isPasswordInput = type === 'password';

    if (isPasswordInput && React.isValidElement(postfixIcon) && !onPostfixIconClick) {
      return React.cloneElement(postfixIcon as React.ReactElement<PasswordToggleProps>, {
        isVisible: showPassword,
        onToggle: () => setShowPassword(!showPassword),
        disabled,
      });
    }

    if (onPostfixIconClick) {
      return (
        <button
          type="button"
          onClick={onPostfixIconClick}
          disabled={disabled}
          tabIndex={-1}
          className="flex items-center p-0 bg-transparent border-none cursor-pointer hover:opacity-70 disabled:cursor-not-allowed"
        >
          {postfixIcon}
        </button>
      );
    }

    return postfixIcon;
  }, [postfixIcon, type, showPassword, disabled, onPostfixIconClick]);

  return (
    <div className="relative">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}

      {hasIcons ? (
        <div className={clsx(CONTAINER_CLASSES, isError && ERROR_CLASSES, className)}>
          {prefixIcon && (
            <div
              className={clsx(
                'flex items-center shrink-0 text-gray-500 mr-2.5',
                sizeConfig.prefixIcon,
              )}
            >
              {prefixIcon}
            </div>
          )}
          <input
            id={inputId}
            type={inputType}
            disabled={disabled}
            aria-invalid={isError}
            aria-describedby={errorMessageId}
            className={clsx(
              'flex-1 bg-transparent border-none outline-none text-gray-900 placeholder-gray-700',
              prefixIcon ? sizeConfig.inputWithPrefix : sizeConfig.input,
            )}
            {...props}
          />
          {renderedPostfixIcon && (
            <div className={clsx('flex items-center shrink-0', sizeConfig.postfixIcon)}>
              {renderedPostfixIcon}
            </div>
          )}
        </div>
      ) : (
        <input
          id={inputId}
          type={inputType}
          disabled={disabled}
          aria-invalid={isError}
          aria-describedby={errorMessageId}
          className={clsx(
            BASE_INPUT_CLASSES,
            sizeConfig.input,
            isError && 'border-red-500 focus:border-red-500 focus:ring-red-500/20',
            className,
          )}
          {...props}
        />
      )}

      {errorMessage && (
        <div id={errorMessageId} className="mt-1 text-xs text-red-500 leading-4" role="alert">
          {errorMessage}
        </div>
      )}
    </div>
  );
};

export default Input;
