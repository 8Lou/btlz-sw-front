'use client';

import React from 'react';
import styles from './LinkButton.module.scss';

export type LinkButtonVariant = 'primary' | 'active' | 'disabled';

interface LinkButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: LinkButtonVariant;
  icon?: React.ReactNode;
  iconRotated?: boolean;
  children: React.ReactNode;
}

const LinkButton = ({ 
  variant = 'primary', 
  icon, 
  iconRotated = false, 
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

  const getIconClass = () => {
    return `${styles.icon} ${iconRotated ? styles.rotated : ''}`;
  };

  return (
    <button
      {...props}
      disabled={disabled || variant === 'disabled'}
      className={`${styles.linkButton} ${getVariantClass()} ${className || ''}`}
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
