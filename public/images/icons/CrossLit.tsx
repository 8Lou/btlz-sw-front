import React from 'react';
import { IconProps } from '@/shared/types/types';

const CrossLit = ({ width = 6, height = 6, color = '#4B5675', className = '' }: IconProps) => {
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M5.5 0.500001L0.5 5.5M5.5 5.5L0.5 0.5" stroke={color} strokeLinecap="round" />
    </svg>
  );
};

export default CrossLit;
