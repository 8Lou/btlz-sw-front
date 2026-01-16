import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const CheckIcon2 = ({ width = 15, height = 15, color = '#17C653', className = '' }: IconProps) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 16 16"
    fill="none"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M14.4421 3.95079C14.7411 4.24975 14.7411 4.73447 14.4421 5.03344L7.42457 12.051C7.12561 12.3499 6.64089 12.3499 6.34192 12.051L1.55723 7.26629C1.25827 6.96733 1.25827 6.48261 1.55723 6.18364C1.8562 5.88468 2.34092 5.88468 2.63988 6.18364L6.88325 10.427L13.3595 3.95079C13.6584 3.65182 14.1432 3.65182 14.4421 3.95079Z"
      fill={color}
    />
  </svg>
);

export default CheckIcon2;
