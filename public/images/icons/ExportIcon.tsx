import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const ExportIcon = ({ width = 12, height = 14, color = '#4B5675', className = '' }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 13 15"
    className={className}
  >
    <path
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12.5.98A1.6 1.6 0 0 0 11.355.5h-9.71C1.214.5.803.673.5.98m6 13.52V5.211m0 0-3.7 3.55m3.7-3.55 3.699 3.55"
    ></path>
  </svg>
);

export default ExportIcon;
