'use client';

import React from 'react';
import clsx from 'clsx';
import { SpinnerGap } from '@/icons';
import { SPINNER_SIZE_MAP, SPINNER_COLOR_MAP, type ButtonVariant } from '@/shared/consts/ui';

type ButtonSize = 'xxs' | 'xs' | 'sm' | 'md' | 'lg';

const DISABLED_CLASSES =
  'disabled:cursor-not-allowed disabled:opacity-60 disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-60 aria-disabled:pointer-events-none';
const FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500';
const TRANSITION_CLASSES = 'transition-all duration-150 ease-in-out';

const BASE_CLASSES = [
  'inline-flex items-center justify-center',
  'font-normal leading-tight',
  'rounded-md outline-none',
  'relative cursor-pointer',
  TRANSITION_CLASSES,
  FOCUS_CLASSES,
];

const VARIANT_CLASSES: Record<ButtonVariant, string[]> = {
  primary: [
    'border-0 bg-primary-500 text-white',
    'hover:bg-primary-600',
    'active:bg-primary-700 active:translate-y-px',
  ],
  secondary: [
    'border-0 bg-gray-200 text-gray-700',
    'hover:bg-gray-300 hover:text-gray-800',
    'active:bg-gray-300 active:translate-y-px',
  ],
  'primary-disabled': ['border-0 bg-gray-200 text-gray-500', 'cursor-not-allowed'],
  outline: [
    'bg-transparent border-2 border-gray-300 text-gray-700',
    'hover:bg-gray-50 hover:border-gray-400',
    'active:bg-gray-100 active:translate-y-px',
  ],
  ghost: ['border-0 bg-transparent text-current', 'hover:bg-gray-100', 'active:bg-gray-200'],
  'ghost-danger': [
    'border-0 bg-transparent text-danger-500',
    'hover:bg-danger-50',
    'active:bg-danger-100',
  ],
  link: [
    'border-0 bg-transparent text-primary-500 underline underline-offset-2 [text-decoration-skip-ink:none]',
    'hover:text-primary-600',
    'active:text-primary-700',
  ],
};

const VARIANT_DISABLED_CLASSES: Record<ButtonVariant, string[]> = {
  primary: [
    'disabled:bg-gray-200 disabled:text-gray-500',
    'aria-disabled:bg-gray-200 aria-disabled:text-gray-500',
  ],
  secondary: [
    'disabled:bg-gray-100 disabled:text-gray-400',
    'aria-disabled:bg-gray-100 aria-disabled:text-gray-400',
  ],
  'primary-disabled': [],
  outline: [
    'disabled:border-gray-200 disabled:text-gray-400 disabled:bg-gray-50',
    'aria-disabled:border-gray-200 aria-disabled:text-gray-400 aria-disabled:bg-gray-50',
  ],
  ghost: [],
  'ghost-danger': [],
  link: [],
};

const SIZE_GAP: Record<ButtonSize, string> = {
  xxs: 'gap-1',
  xs: 'gap-1',
  sm: 'gap-1.5',
  md: 'gap-2',
  lg: 'gap-2',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xxs: 'px-2 py-1 text-[10px] h-[18px]',
  xs: 'px-3 py-1.5 text-xs h-[26px]',
  sm: 'px-4 py-2 text-sm h-8',
  md: 'px-4 py-2.5 text-sm h-10',
  lg: 'px-6 py-4 text-base h-12',
};
const ICON_ONLY_SIZE_CLASSES: Record<ButtonSize, string> = {
  xxs: 'w-[18px] h-[18px] p-0',
  xs: 'w-[26px] h-[26px] p-0',
  sm: 'w-8 h-8 p-0',
  md: 'w-10 h-10 p-0',
  lg: 'w-12 h-12 p-0',
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  _contentAlign?: 'left' | 'center';
  /** При userEvents={false} кнопка не интерактивна (по факту disabled) но не отображается как disabled.  */
  userEvents?: boolean;
}

interface IconOnlyButtonProps extends ButtonProps {
  children?: never;
  'aria-label': string;
}

interface ButtonWithChildrenProps extends ButtonProps {
  children: React.ReactNode;
  'aria-label'?: string;
}

type ButtonComponentProps = IconOnlyButtonProps | ButtonWithChildrenProps;

const Button: React.FC<ButtonComponentProps> = ({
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
  _contentAlign = 'center',
  userEvents = true,
  ...props
}) => {
  const isIconOnly = !children && (leftIcon || rightIcon);
  const spinnerSize = SPINNER_SIZE_MAP[size];
  const spinnerColorClass = SPINNER_COLOR_MAP[variant];

  const isDisabledByUserEvents = !userEvents && !disabled;
  const isActuallyDisabled = disabled || !userEvents;

  return (
    <button
      {...props}
      type={type}
      disabled={isActuallyDisabled}
      aria-disabled={isActuallyDisabled || undefined}
      onClick={loading ? (e) => e.preventDefault() : props.onClick}
      className={clsx(
        ...BASE_CLASSES,
        VARIANT_CLASSES[variant],
        !isDisabledByUserEvents && DISABLED_CLASSES,
        !isDisabledByUserEvents && VARIANT_DISABLED_CLASSES[variant],
        isDisabledByUserEvents && 'pointer-events-none',
        isIconOnly ? ICON_ONLY_SIZE_CLASSES[size] : SIZE_CLASSES[size],
        {
          'w-full': fullWidth && !isIconOnly,
          'cursor-wait pointer-events-none': loading,
        },
        className,
      )}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <SpinnerGap width={spinnerSize} className={clsx('animate-spin', spinnerColorClass)} />
        </div>
      )}

      <div
        className={clsx(
          'flex items-center justify-center h-full',
          !isIconOnly && SIZE_GAP[size],
          loading && 'invisible',
        )}
      >
        {leftIcon}
        {children && <span className="whitespace-nowrap">{children}</span>}
        {rightIcon}
      </div>
    </button>
  );
};

export default Button;
export type { ButtonComponentProps as ButtonProps };
