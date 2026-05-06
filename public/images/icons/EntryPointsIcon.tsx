import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const EntryPointsIcon = ({
  width = 20,
  height = 20,
  color = '#99A1B7',
  className = '',
}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    className={className}
    viewBox="0 0 20 20"
  >
    <path
      fill={color}
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10 1.667a8.333 8.333 0 1 0 0 16.666 8.333 8.333 0 0 0 0-16.666M3.333 10a6.667 6.667 0 1 1 13.334 0 6.667 6.667 0 0 1-13.334 0M10 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10m-3.333 5a3.333 3.333 0 1 1 6.666 0 3.333 3.333 0 0 1-6.666 0M10 8.333a1.667 1.667 0 1 0 0 3.334 1.667 1.667 0 0 0 0-3.334"
    />
  </svg>
);

export default EntryPointsIcon;
