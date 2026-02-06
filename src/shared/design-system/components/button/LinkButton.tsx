'use client';

import React, { forwardRef, useState } from 'react';
import { cn } from '../../utils/classNames';
import { useTheme } from '../../theme/ThemeContext';
import { colorTokens } from '../../tokens/colors';
import { typographyTokens } from '../../tokens/typography';

export interface LinkButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg';
  underlined?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  iconRotated?: boolean;
  children?: React.ReactNode;
}

const LinkButton = forwardRef<HTMLButtonElement, LinkButtonProps>(
  (
    {
      size = 'md',
      underlined = false,
      leftIcon,
      rightIcon,
      iconRotated = false,
      children,
      className,
      disabled,
      onMouseEnter,
      onMouseLeave,
      ...props
    },
    ref
  ) => {
    const { theme } = useTheme();
    const colors = colorTokens[theme];
    const [isHovered, setIsHovered] = useState(false);
    
    const sizeStyles = {
      sm: {
        fontSize: typographyTokens.fontSize.xs,
        gap: '0.25rem',
      },
      md: {
        fontSize: typographyTokens.fontSize.sm,
        gap: '0.375rem',
      },
      lg: {
        fontSize: typographyTokens.fontSize.base,
        gap: '0.5rem',
      },
    };

    const currentSizeStyle = sizeStyles[size];

    const getLinkStyles = (): React.CSSProperties => {
      const styles: React.CSSProperties = {
        fontSize: currentSizeStyle.fontSize,
        gap: currentSizeStyle.gap,
        color: disabled ? colors.neutral[400] : colors.primary[500],
        textDecoration: 'none',
      };

      if (!disabled && isHovered) {
        return {
          ...styles,
          color: colors.primary[600],
          textDecoration: underlined ? 'underline' : 'none',
          textUnderlineOffset: underlined ? '4px' : undefined,
        };
      }

      return styles;
    };

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!disabled) {
        setIsHovered(true);
      }
      onMouseEnter?.(e);
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      setIsHovered(false);
      onMouseLeave?.(e);
    };

    const buttonClasses = cn(
      'inline-flex items-center font-medium transition-all duration-200',
      'focus:outline-none focus:ring-2 focus:ring-offset-2',
      'bg-transparent border-none cursor-pointer',
      disabled && 'cursor-not-allowed',
      className
    );

    const iconClasses = cn(
      'flex-shrink-0 transition-transform duration-300',
      iconRotated && 'rotate-180'
    );

    return (
      <button
        ref={ref}
        className={buttonClasses}
        style={getLinkStyles()}
        disabled={disabled}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={(e) => {
          if (!disabled) {
            e.currentTarget.style.boxShadow = `0 0 0 2px ${colors.primary[500]}40`;
          }
        }}
        onBlur={(e) => {
          e.currentTarget.style.boxShadow = '0 0 0 2px transparent';
        }}
        {...props}
      >
        {leftIcon && (
          <span className={iconClasses}>{leftIcon}</span>
        )}
        {children}
        {rightIcon && (
          <span className={iconClasses}>{rightIcon}</span>
        )}
      </button>
    );
  }
);

LinkButton.displayName = 'LinkButton';

export { LinkButton };