import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const MinusIcon = ({
  width = 16,
  height = 16,
  color = 'var(--color-primary-500)',
  className = '',
}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 24 24"
    className={className}
  >
    <path
      fill={color}
      fillRule="evenodd"
      d="M3.25 12c0-.635.453-1.15 1.011-1.15H19.74c.558 0 1.011.515 1.011 1.15s-.453 1.15-1.011 1.15H4.26c-.558 0-1.011-.515-1.011-1.15"
      clipRule="evenodd"
    ></path>
  </svg>
);

export default MinusIcon;
