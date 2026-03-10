import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const RefreshIcon = ({
  width = 18,
  height = 18,
  color = 'var(--color-primary-500)',
  className = '',
}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 18 18"
    className={className}
  >
    <path
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M2.384 6.75a7.2 7.2 0 1 1 1.12 6.621m-.516-.771q.234.403.516.771m0 0L5.175 11.7h-3.6v3.6zM3.375 12 2.25 13.5"
    ></path>
  </svg>
);

export default RefreshIcon;
