'use client';

import React from 'react';
import clsx from 'clsx';
import styles from './LinkButton.module.scss';

export type LinkButtonVariant = 'primary' | 'active' | 'disabled';

interface LinkButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: LinkButtonVariant;
  size?: 'small' | 'medium' | 'large';
  icon?: React.ReactNode;
  iconRotated?: boolean;
  underlined?: boolean;
  children: React.ReactNode;
}

const LinkButton = ({ 
  variant = 'primary', 
  size = 'medium',
  icon, 
  iconRotated = false,
  underlined = false,
  children, 
  className,
  disabled,
  ...props 
}: LinkButtonProps) => {
  const getVariantClass = () => {
    if (disabled) return styles.disabled;
    switch (variant) {
      case 'active':
        return styles.active;
      case 'disabled':
        return styles.disabled;
      case 'primary':
      default:
        return styles.primary;
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case 'small':
        return styles.small;
      case 'medium':
        return styles.medium;
      case 'large':
        return styles.large;
      default:
        return styles.medium;
    }
  };

  const getIconClass = () => {
    return clsx(styles.icon, iconRotated && styles.rotated);
  };

  return (
    <button
      {...props}
      disabled={disabled || variant === 'disabled'}
      className={clsx(
        styles.linkButton,
        getVariantClass(),
        getSizeClass(),
        underlined && styles.underlined,
        className
      )}
    >
      {children}
      {icon && (
        <span className={getIconClass()}>
          {icon}
        </span>
      )}
    </button>
  );
};

export { LinkButton };
