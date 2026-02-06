'use client';

import React, { forwardRef, useState } from 'react';
import { cn } from '../../utils/classNames';
import { useTheme } from '../../theme/ThemeContext';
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
  children?: React.ReactNode;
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
    const [isHovered, setIsHovered] = useState(false);
    const [isActive, setIsActive] = useState(false);
    
    const isDisabled = disabled || loading;
    const variantConfig = config.variants[variant];
    const sizeConfig = config.sizes[size];
    
    const getButtonStyles = (): React.CSSProperties => {
      const styles: React.CSSProperties = {
        backgroundColor: variantConfig.backgroundColor,
        color: variantConfig.color,
        borderColor: variantConfig.borderColor,
        padding: sizeConfig.padding,
        fontSize: sizeConfig.fontSize,
        lineHeight: sizeConfig.lineHeight,
        minHeight: sizeConfig.minHeight,
        width: fullWidth ? '100%' : 'auto',
        boxShadow: `0 0 0 2px transparent`,
        textDecoration: variant === 'link' ? 'none' : undefined,
        ...style,
      };

      if (isDisabled) {
        return {
          ...styles,
          backgroundColor: variantConfig.disabledBackgroundColor,
          color: variantConfig.disabledColor,
          borderColor: variantConfig.disabledBorderColor || styles.borderColor,
        };
      } else if (isActive) {
        return {
          ...styles,
          backgroundColor: variantConfig.activeBackgroundColor,
          color: variantConfig.activeColor || styles.color,
          borderColor: variantConfig.activeBorderColor || styles.borderColor,
        };
      } else if (isHovered) {
        return {
          ...styles,
          backgroundColor: variantConfig.hoverBackgroundColor,
          color: variantConfig.hoverColor || styles.color,
          borderColor: variantConfig.hoverBorderColor || styles.borderColor,
          textDecoration: variant === 'link' ? 'underline' : undefined,
          textUnderlineOffset: variant === 'link' ? '4px' : undefined,
        };
      }

      return styles;
    };

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!isDisabled) {
        setIsHovered(true);
      }
      onMouseEnter?.(e);
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      setIsHovered(false);
      setIsActive(false);
      onMouseLeave?.(e);
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!isDisabled) {
        setIsActive(true);
      }
      onMouseDown?.(e);
    };

    const handleMouseUp = (e: React.MouseEvent<HTMLButtonElement>) => {
      setIsActive(false);
      onMouseUp?.(e);
    };

    const buttonClasses = cn(
      config.base,
      fullWidth && 'w-full',
      loading && 'cursor-wait',
      'gap-2',
      className
    );

    return (
      <button
        ref={ref}
        className={buttonClasses}
        style={getButtonStyles()}
        disabled={isDisabled}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onFocus={(e) => {
          if (!isDisabled) {
            e.currentTarget.style.boxShadow = `0 0 0 2px ${variantConfig.focusRingColor}40`;
          }
        }}
        onBlur={(e) => {
          e.currentTarget.style.boxShadow = '0 0 0 2px transparent';
        }}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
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