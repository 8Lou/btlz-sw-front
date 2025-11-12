import React from 'react';
import { IconProps } from '@/shared/types/types';

const TrashIcon = ({ width = 18, height = 19, color = '#C4CADA', className = '' }: IconProps) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M1 4H17M6 1H12M7 14V8M11 14V8M12.5 18H5.5C4.39543 18 3.5 17.1046 3.5 16L3.0434 5.04163C3.01973 4.47351 3.47392 4 4.04253 4H13.9575C14.5261 4 14.9803 4.47351 14.9566 5.04163L14.5 16C14.5 17.1046 13.6046 18 12.5 18Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default TrashIcon;