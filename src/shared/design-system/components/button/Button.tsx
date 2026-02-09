'use client';

import React, { forwardRef } from 'react';
import { cn } from '../../utils/classNames';
import { useTheme } from '../../theme/ThemeContext';
import LoadingIcon from '@/shared/icons/LoadingIcon';
import {
  createButtonConfig,
  ButtonVariant,
  ButtonSize
} from './config';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      leftIcon,
      rightIcon,
      children,
      className,
      disabled,
      style,
      onMouseEnter,
      onMouseLeave,
      onMouseDown,
      onMouseUp,
      ...props
    },
    ref
  ) => {
    const { theme } = useTheme();
    const config = createButtonConfig(theme);

    const isDisabled = disabled || loading;
    const variantConfig = config.variants[variant];
    const sizeConfig = config.sizes[size];

    const cssVariables: React.CSSProperties = {
      '--btn-bg': variantConfig.backgroundColor,
      '--btn-color': variantConfig.color,
      '--btn-border': variantConfig.borderColor,
      '--btn-hover-bg': variantConfig.hoverBackgroundColor,
      '--btn-hover-color': variantConfig.hoverColor || variantConfig.color,
      '--btn-hover-border': variantConfig.hoverBorderColor || variantConfig.borderColor,
      '--btn-active-bg': variantConfig.activeBackgroundColor,
      '--btn-active-color': variantConfig.activeColor || variantConfig.color,
      '--btn-active-border': variantConfig.activeBorderColor || variantConfig.borderColor,
      '--btn-disabled-bg': variantConfig.disabledBackgroundColor,
      '--btn-disabled-color': variantConfig.disabledColor,
      '--btn-disabled-border': variantConfig.disabledBorderColor || variantConfig.borderColor,
      '--btn-focus-ring': `${variantConfig.focusRingColor}40`,
      '--btn-padding': sizeConfig.padding,
      '--btn-font-size': sizeConfig.fontSize,
      '--btn-line-height': sizeConfig.lineHeight,
      '--btn-min-height': sizeConfig.minHeight,
      ...style,
    };

    const buttonClasses = cn(
      // Базовые стили
      'inline-flex items-center justify-center font-medium rounded-md border whitespace-nowrap',
      'transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2',

      // Динамические стили через CSS переменные
      '[background-color:var(--btn-bg)] [color:var(--btn-color)] [border-color:var(--btn-border)]',
      '[padding:var(--btn-padding)] [font-size:var(--btn-font-size)] [line-height:var(--btn-line-height)] [min-height:var(--btn-min-height)]',

      // Hover состояния через Tailwind псевдоклассы (без ре-рендеров!)
      'hover:[background-color:var(--btn-hover-bg)] hover:[color:var(--btn-hover-color)] hover:[border-color:var(--btn-hover-border)]',

      // Active состояния
      'active:[background-color:var(--btn-active-bg)] active:[color:var(--btn-active-color)] active:[border-color:var(--btn-active-border)]',

      // Disabled состояния
      'disabled:[background-color:var(--btn-disabled-bg)] disabled:[color:var(--btn-disabled-color)] disabled:[border-color:var(--btn-disabled-border)]',
      'disabled:opacity-50 disabled:cursor-not-allowed',

      // Focus состояния
      'focus:[box-shadow:0_0_0_2px_var(--btn-focus-ring)]',

      // Специальные стили для link варианта
      variant === 'link' && 'hover:underline hover:[text-underline-offset:4px]',

      // Утилитарные классы
      fullWidth && 'w-full',
      loading && 'cursor-wait',
      'gap-2',
      className
    );

    return (
      <button
        ref={ref}
        className={buttonClasses}
        style={cssVariables}
        disabled={isDisabled}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        {...props}
      >
        {loading && <LoadingIcon className="h-4 w-4" />}
        {!loading && leftIcon && (
          <span className="flex-shrink-0">{leftIcon}</span>
        )}
        {children && (
          <span className={cn(loading && 'opacity-0')}>{children}</span>
        )}
        {!loading && rightIcon && (
          <span className="flex-shrink-0">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };