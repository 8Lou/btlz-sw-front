import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const RetangleIcon = ({ width = 4, height = 4, color = '#fff', className = '' }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 4 4"
    className={className}
  >
    <rect width="4" height="4" fill={color} rx="2"></rect>
  </svg>
);

export default RetangleIcon;
