import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const ChevronDownIcon = ({
  width = 24,
  height = 24,
  color = '#000000',
  className = '',
}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 24 24"
    className={className}
  >
    <path
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M16.8 9.6 12 14.4 7.2 9.6"
    ></path>
  </svg>
);

export default ChevronDownIcon;
