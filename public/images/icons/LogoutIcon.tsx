import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const LogoutIcon = ({ width = 20, height = 20, color = '#99A1B7', className = '' }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 20 20"
    className={className}
  >
    <path
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M7.794 13.5v1.75c0 .464.186.91.517 1.237.33.329.78.513 1.248.513h6.176c.468 0 .917-.184 1.248-.513.331-.328.517-.773.517-1.237V4.75c0-.464-.186-.91-.517-1.237A1.77 1.77 0 0 0 15.735 3H9.56c-.468 0-.917.184-1.248.513a1.74 1.74 0 0 0-.517 1.237V6.5m5.294 3.5H2.5m0 0 2.647 2.625M2.5 10l2.647-2.625"
    ></path>
  </svg>
);

export default LogoutIcon;
