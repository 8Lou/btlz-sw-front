import React from 'react';
import { IconProps } from '@/shared/types/types';

const AlertCircle = ({
  width = 24,
  height = 24,
  color,
  className = '',
}: IconProps) => {
  return (
    <svg
      className={className || ''}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12.0004 12.0004V7.20039M12.0004 15.5582V15.6004M21.6004 12.0004C21.6004 17.3023 17.3023 21.6004 12.0004 21.6004C6.69846 21.6004 2.40039 17.3023 2.40039 12.0004C2.40039 6.69846 6.69846 2.40039 12.0004 2.40039C17.3023 2.40039 21.6004 6.69846 21.6004 12.0004Z"
        stroke={color || 'inherit'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default AlertCircle;
