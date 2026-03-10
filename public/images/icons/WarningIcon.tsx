import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const WarningIcon = ({ width = 80, height = 80, color = '#F6B100', className = '' }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 80 80"
    className={className}
  >
    <rect width="80" height="80" fill="#FFF8DD" rx="40"></rect>
    <path
      fill={color}
      d="M40 27a13 13 0 1 0 13 13 13.025 13.025 0 0 0-13-13m-1 7a1 1 0 0 1 2 0v7a1 1 0 0 1-2 0zm1 13a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3"
    ></path>
  </svg>
);

export default WarningIcon;
