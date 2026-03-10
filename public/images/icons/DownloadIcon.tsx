import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const DownloadIcon = ({
  width = 16,
  height = 16,
  color = 'var(--color-primary-500)',
  className = '',
}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 16 16"
    className={className}
  >
    <path
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M2.81 13.615c.263.265.62.414.99.414h8.4c.372 0 .728-.149.99-.414M8.001 1.971v8m0 0 3.2-3.057m-3.2 3.057-3.2-3.057"
    ></path>
  </svg>
);

export default DownloadIcon;
