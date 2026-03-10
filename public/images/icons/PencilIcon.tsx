import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const PencilIcon = ({ width = 16, height = 16, color = '#78829D', className = '' }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 16 16"
    className={className}
  >
    <g clipPath="url(#clip0_26845_16626)">
      <path
        fill={color}
        d="m14.63 3.282-1.918-1.918a1.9 1.9 0 0 0-2.634 0L8.661 2.801 2.378 9.057a.5.5 0 0 0-.107.18L.894 13.383q-.065.181-.073.374v.04c-.007.234.05.466.167.669 0 0 .04.047.053.073q.073.125.174.227a1.34 1.34 0 0 0 1.39.328l4.145-1.377a.5.5 0 0 0 .18-.114l6.263-6.269 1.437-1.444a1.83 1.83 0 0 0 .548-1.337 1.85 1.85 0 0 0-.548-1.27m-8.048 9.264-1.57-1.564-1.571-1.57L8.989 3.87l3.141 3.134zm-4.304 1.618h-.127a.35.35 0 0 1-.174-.06.36.36 0 0 1-.107-.234.5.5 0 0 1 0-.127l.107-.521.796.795zm1.557-.515-1.49-1.49.608-1.818 1.337 1.337 1.337 1.336zm10.087-8.442-1.083 1.09-3.142-3.142 1.09-1.082a.86.86 0 0 1 1.216 0l1.918 1.918a.86.86 0 0 1 0 1.216"
      ></path>
    </g>
    <defs>
      <clipPath id="clip0_26845_16626">
        <path fill="#fff" d="M0 0h16v16H0z"></path>
      </clipPath>
    </defs>
  </svg>
);

export default PencilIcon;
