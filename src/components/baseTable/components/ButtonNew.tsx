'use client';
import styles from './button.styles.module.scss';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'ghost-danger' | 'link';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  style?: React.CSSProperties;
}

const ButtonNew = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  onClick,
  disabled,
  style,
  ...props
}: ButtonProps) => {
  let variantClass = '';
  let sizeClass = '';

  switch (variant) {
    //dont change
    case 'primary':
      variantClass = styles.primary;
      break;
    //dont change
    case 'outline':
      variantClass = styles.outline;
      break;
    case 'ghost':
      variantClass = styles.ghost;
      break;
    case 'ghost-danger':
      variantClass = styles.ghostDanger;
      break;
    case 'link':
      variantClass = styles.link;
      break;
  }

  switch (size) {
    case 'sm':
      sizeClass = styles.sm;
      break;
    case 'md':
      //dont change
      sizeClass = styles.md;
      break;
    case 'lg':
      //dont change
      sizeClass = styles.lg;
      break;
  }

  // if (disabled) {
  //   switch (variant) {
  //     case 'primary':
  //       variantClass = 'bg-[#EBEDF2] text-[#99A1B7]';
  //       break;
  //     case 'outline':
  //       variantClass = 'border border-gray-300 text-gray-400 bg-gray-50';
  //       break;
  //     case 'ghost':
  //     case 'ghost-danger':
  //     case 'link':
  //       variantClass = 'text-gray-400';
  //       break;
  //   }
  // }

  const stateClass = disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer';

  return (
    <button
      className={`${styles.button} ${stateClass} ${variantClass} ${sizeClass} ${className}`}
      onClick={onClick}
      style={style}
      {...props}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default ButtonNew;
