import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const TrashIcon03 = ({ width = 24, height = 24, color = '#99A1B7', className = '' }: IconProps) => (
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
      strokeWidth="2"
      d="M2.4 5.4h19.2M8.4 1.8h7.2m.6 20.4H7.8a2.4 2.4 0 0 1-2.4-2.4L4.852 6.65a1.2 1.2 0 0 1 1.2-1.25h11.897a1.2 1.2 0 0 1 1.2 1.25L18.6 19.8a2.4 2.4 0 0 1-2.4 2.4Z"
    ></path>
  </svg>
);

export default TrashIcon03;
