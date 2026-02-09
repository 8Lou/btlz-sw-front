'use client';

import React from 'react';
import styles from './Button.module.scss';
import clsx from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | 'primary'
    | 'secondary'
    | 'primary-disabled'
    | 'outline'
    | 'ghost'
    | 'ghost-danger'
    | 'link';
  size?: 'xxs' | 'xs' | 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  textAlign?: string;
}

//TODO need refactor this component
const Button = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  onClick,
  textAlign,
  disabled,
  ...props
}: ButtonProps) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'primary':
        return styles.primary;
      case 'secondary':
        return styles.secondary;
      case 'primary-disabled':
        return styles['primary-disabled'];
      case 'outline':
        return styles.outline;
      case 'ghost':
        return styles.ghost;
      case 'ghost-danger':
        return styles.ghostDanger;
      case 'link':
        return styles.link;
      default:
        return styles.primary;
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case 'xxs':
        return styles.xxs;
      case 'xs':
        return styles.xs;
      case 'sm':
        return styles.sm;
      case 'md':
        return styles.md;
      case 'lg':
        return styles.lg;
      default:
        return styles.md;
    }
  };

  return (
    <button
      className={clsx(
        styles.button,
        getVariantClass(),
        getSizeClass(),
        className,
        textAlign === 'left' ? styles.alignLeft : '',
      )}
      onClick={onClick}
      {...props}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;
