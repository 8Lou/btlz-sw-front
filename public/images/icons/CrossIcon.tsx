import React from 'react';
import { IconProps } from '@/shared/types/types';

const CrossIcon = ({ width = 16, height = 16, color = '#F8285A', className }: IconProps) => {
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
        d="M11.9336 3.04517C12.2158 2.76292 12.6738 2.76292 12.9561 3.04517C13.2379 3.3273 13.2378 3.78445 12.9561 4.06665L9.02246 7.99927L12.9561 11.9329C13.2382 12.2151 13.2383 12.6731 12.9561 12.9553C12.6739 13.2375 12.2159 13.2374 11.9336 12.9553L8 9.02173L4.06738 12.9553C3.78518 13.2371 3.32803 13.2372 3.0459 12.9553C2.76365 12.6731 2.76365 12.2151 3.0459 11.9329L6.97852 7.99927L3.0459 4.06665C2.76383 3.78439 2.76371 3.32735 3.0459 3.04517C3.32809 2.76298 3.78512 2.7631 4.06738 3.04517L8 6.97778L11.9336 3.04517Z"
        fill={color}
      />
    </svg>
  );
};

export default CrossIcon;
