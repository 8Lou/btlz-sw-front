'use client';

import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { SpinnerGap } from '@/icons';

const DISABLED_CLASSES = 'disabled:cursor-not-allowed disabled:opacity-60 disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-60 aria-disabled:pointer-events-none';
const FOCUS_CLASSES = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary-500)]';
const TRANSITION_CLASSES = 'transition-all duration-150 ease-in-out';

const BASE_CLASSES = [
  'inline-flex items-center justify-center',
  'font-normal leading-tight',
  'rounded-md outline-none',
  'relative cursor-pointer',
  TRANSITION_CLASSES,
  FOCUS_CLASSES,
  DISABLED_CLASSES,
];

const VARIANT_CLASSES = {
  primary: [
    'border-0 bg-[var(--color-primary-500)] text-white',
    'hover:bg-[var(--color-primary-600)]',
    'active:bg-[var(--color-primary-700)] active:translate-y-px',
    'disabled:bg-gray-200 disabled:text-gray-500',
    'aria-disabled:bg-gray-200 aria-disabled:text-gray-500'
  ],
  secondary: [
    'border-0 bg-gray-200 text-gray-700',
    'hover:bg-gray-300 hover:text-gray-800',
    'active:bg-gray-300 active:translate-y-px',
    'disabled:bg-gray-100 disabled:text-gray-400',
    'aria-disabled:bg-gray-100 aria-disabled:text-gray-400'
  ],
  'primary-disabled': [
    'border-0 bg-gray-200 text-gray-500',
    'cursor-not-allowed'
  ],
  outline: [
    'bg-transparent border-2 border-gray-300 text-gray-700',
    'hover:bg-gray-50 hover:border-gray-400',
    'active:bg-gray-100 active:translate-y-px',
    'disabled:border-gray-200 disabled:text-gray-400 disabled:bg-gray-50',
    'aria-disabled:border-gray-200 aria-disabled:text-gray-400 aria-disabled:bg-gray-50'
  ],
  ghost: [
    'border-0 bg-transparent text-current',
    'hover:bg-gray-100',
    'active:bg-gray-200'
  ],
  'ghost-danger': [
    'border-0 bg-transparent text-[var(--color-danger-500)]',
    'hover:bg-[var(--color-danger-50)]',
    'active:bg-[var(--color-danger-100)]'
  ],
  link: [
    'border-0 bg-transparent text-[var(--color-primary-500)] underline underline-offset-2',
    'hover:text-[var(--color-primary-600)]',
    'active:text-[var(--color-primary-700)]'
  ]
} as const;

const SIZE_CLASSES = {
  xxs: 'px-2 py-1 text-[10px] gap-1 h-[18px]',
  xs: 'px-3 py-1.5 text-xs gap-1 h-[26px]',
  sm: 'px-4 py-2 text-sm gap-1.5 h-8',
  md: 'px-5 py-2.5 text-sm gap-2 h-10',
  lg: 'px-6 py-4 text-base gap-2 h-12'
} as const;

type ButtonVariant = 'primary' | 'secondary' | 'primary-disabled' | 'outline' | 'ghost' | 'ghost-danger' | 'link';
type ButtonSize = 'xxs' | 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  textAlign?: 'left' | 'center';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  children,
  className,
  disabled,
  type = 'button',
  textAlign = 'center',
  ...props
}, ref) => {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      className={clsx(
        BASE_CLASSES,
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        {
          'w-full': fullWidth,
          'w-auto': !fullWidth,
          'justify-center': textAlign === 'center',
          'cursor-wait pointer-events-none': loading, // ← ЗДЕСЬ
        },
        className
      )}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={loading}
      {...props}
    >
      {loading && (
        <SpinnerGap 
          width={size === 'xxs' || size === 'xs' ? 12 : size === 'lg' ? 18 : 16}
          height={size === 'xxs' || size === 'xs' ? 12 : size === 'lg' ? 18 : 16}
          className={clsx(
            "animate-spin pointer-events-none", // ← И ЗДЕСЬ
            {
              "text-white": variant === 'primary',
              "text-gray-700": variant === 'secondary' || variant === 'outline',
              "text-gray-500": variant === 'primary-disabled',
              "text-current": variant === 'ghost',
              "text-[var(--color-danger-500)]": variant === 'ghost-danger',
              "text-[var(--color-primary-500)]": variant === 'link',
            }
          )}
        />
      )}
      {!loading && leftIcon && (
        <span className="inline-flex items-center flex-shrink-0">
          {leftIcon}
        </span>
      )}
      <span className="inline-flex items-center whitespace-nowrap">
        {children}
      </span>
      {!loading && rightIcon && (
        <span className="inline-flex items-center flex-shrink-0">
          {rightIcon}
        </span>
      )}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;
export type { ButtonProps };
