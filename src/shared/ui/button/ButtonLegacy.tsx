'use client';

import React from 'react';
import { Button as NewButton, ButtonProps as NewButtonProps } from '@/shared/design-system';

// Legacy interface mapping
interface LegacyButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size'> {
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

// Map variants
const mapLegacyVariant = (variant: LegacyButtonProps['variant']): NewButtonProps['variant'] => {
  switch (variant) {
    case 'primary-disabled':
      return 'secondary'; // Map to secondary as closest equivalent
    case 'ghost-danger':
      return 'danger';
    case 'ghost':
      return 'ghost';
    case 'link':
      return 'link';
    case 'outline':
      return 'outline';
    case 'secondary':
      return 'secondary';
    case 'primary':
    default:
      return 'primary';
  }
};

// Map sizes
const mapLegacySize = (size: LegacyButtonProps['size']): NewButtonProps['size'] => {
  switch (size) {
    case 'xxs':
    case 'xs':
      return 'xs';
    case 'sm':
      return 'sm';
    case 'lg':
      return 'lg';
    case 'md':
    default:
      return 'md';
  }
};

/**
 * @deprecated Use Button from @/shared/design-system instead
 * This component will be removed in the future
 */
const ButtonLegacy = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  onClick,
  disabled,
  ...props
}: LegacyButtonProps) => {

  const newVariant = mapLegacyVariant(variant);
  const newSize = mapLegacySize(size);

  // Handle special cases
  const isDisabled = disabled || variant === 'primary-disabled';

  return (
    <NewButton
      variant={newVariant}
      size={newSize}
      className={className}
      onClick={onClick}
      disabled={isDisabled}
      fullWidth={false}
      {...props}
    >
      {children}
    </NewButton>
  );
};

export default ButtonLegacy;