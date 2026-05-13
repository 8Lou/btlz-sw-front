'use client';

import React from 'react';
import { getInitials } from '@/utils/getInitials';
import styles from './Avatar.module.scss';

export interface AvatarProps {
  name: string;
  size?: number | string;
  variant?: 'default' | 'purple' | 'header' | 'headerLarge' | 'headerAvatar' | 'headerLargeAvatar';
  className?: string;
}

const Avatar = ({ name, size = 40, variant = 'default', className }: AvatarProps) => {
  const sizeValue = typeof size === 'number' ? `${size}px` : size;
  const sizeNum = typeof size === 'number' ? size : parseInt(size, 10) || 40;
  const initials = getInitials(name);

  const getVariantClass = () => {
    switch (variant) {
      case 'purple':
        return styles.purple;
      case 'header':
        return styles.header;
      case 'headerLarge':
        return styles.headerLarge;
      case 'headerAvatar':
        return styles.headerAvatar;
      case 'headerLargeAvatar':
        return styles.headerLargeAvatar;
      default:
        return styles.default;
    }
  };

  const getFontSize = () => {
    if (sizeNum <= 30) return '14px';

    if (sizeNum <= 40) return '14px';

    if (sizeNum <= 56) return '24px';

    return `${Math.round(sizeNum * 0.4)}px`;
  };

  return (
    <div
      className={`${styles.avatar} ${getVariantClass()} ${className || ''}`}
      style={{ width: sizeValue, height: sizeValue, fontSize: getFontSize() }}
    >
      {initials}
    </div>
  );
};

export default Avatar;
