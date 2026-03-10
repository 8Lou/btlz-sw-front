import React from 'react';
import { IconProps } from '@/shared/types/types';

const MenuDotes = ({ color = '#C4CADA', width = 4, height = 14 }: IconProps) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.1 3.7C1.21634 3.7 0.5 2.98366 0.5 2.1C0.5 1.21634 1.21634 0.5 2.1 0.5C2.98366 0.5 3.7 1.21634 3.7 2.1C3.7 2.98366 2.98366 3.7 2.1 3.7Z"
        stroke={color}
      />
      <path
        d="M2.1 8.5C1.21634 8.5 0.5 7.78366 0.5 6.9C0.5 6.01634 1.21634 5.3 2.1 5.3C2.98366 5.3 3.7 6.01634 3.7 6.9C3.7 7.78366 2.98366 8.5 2.1 8.5Z"
        stroke={color}
      />
      <path
        d="M2.1 13.3C1.21634 13.3 0.5 12.5837 0.5 11.7C0.5 10.8163 1.21634 10.1 2.1 10.1C2.98366 10.1 3.7 10.8163 3.7 11.7C3.7 12.5837 2.98366 13.3 2.1 13.3Z"
        stroke={color}
      />
    </svg>
  );
};

export default MenuDotes;
