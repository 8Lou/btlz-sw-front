import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const CheckIcon = ({ width = 15, height = 15, color = '#17C653', className = '' }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 15 15"
    className={className}
  >
    <path
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="m10.5 5.25-4.475 4.5L4.5 8.216"
    ></path>
  </svg>
);

export default CheckIcon;
