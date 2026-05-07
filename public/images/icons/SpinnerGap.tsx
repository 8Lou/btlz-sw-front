import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const SpinnerGap = ({
  width = 16,
  height = 16,
  color = 'var(--color-primary-500)',
  backgroundColor = 'var(--color-primary-light)',
  className = '',
}: IconProps & { backgroundColor?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 120 120"
    className={className}
  >
    <path
      fill={backgroundColor}
      d="M120 60C120 93.1371 93.1371 120 60 120C26.8629 120 0 93.1371 0 60C0 26.8629 26.8629 0 60 0C93.1371 0 120 26.8629 120 60ZM15 60C15 84.8528 35.1472 105 60 105C84.8528 105 105 84.8528 105 60C105 35.1472 84.8528 15 60 15C35.1472 15 15 35.1472 15 60Z"
    />
    <path
      fill={color}
      d="M112.5 60C116.642 60 120.048 56.6293 119.532 52.5195C118.865 47.2104 117.489 42.0032 115.433 37.039C112.417 29.7595 107.998 23.1451 102.426 17.5736C96.8549 12.0021 90.2405 7.58251 82.961 4.56723C77.9968 2.51099 72.7896 1.13526 67.4805 0.468144C63.3707 -0.0482828 60 3.35786 60 7.5C60 11.6421 63.3806 14.9364 67.4654 15.6236C70.8046 16.1853 74.0776 17.1235 77.2208 18.4254C82.6804 20.6869 87.6412 24.0016 91.8198 28.1802C95.9984 32.3588 99.3131 37.3196 101.575 42.7792C102.877 45.9224 103.815 49.1954 104.376 52.5346C105.064 56.6194 108.358 60 112.5 60Z"
    />
  </svg>
);

export default SpinnerGap;
