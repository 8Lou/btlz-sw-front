import React from 'react';
import { IconProps } from '@/shared/types/types';

const FilterIcon = ({ width = 14, height = 14, color = '#C4CADA', className = '' }: IconProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      fill="none"
      viewBox="0 0 14 14"
      className={className}
    >
      <path
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.85 7h6.3m-7.7-2.8h9.1m-5.6 5.6h2.1"
      ></path>
    </svg>
  );
};

export default FilterIcon;
