import * as React from 'react';
import { IconProps } from '@/shared/types/types';
import { FALLBACKS } from '@/shared/consts/ui';

const SpinnerGap = ({
  width = 16,
  height = 16,
  color = FALLBACKS.CURRENT_COLOR,
  className = '',
}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 32 32"
    className={className}
  >
    <path
      fill={color}
      d="M17 4v4a1 1 0 0 1-2 0V4a1 1 0 0 1 2 0m11 11h-4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2m-5.637 5.95a1 1 0 0 0-1.413 1.413l2.825 2.825a1 1 0 0 0 .713.3.96.96 0 0 0 .7-.3.987.987 0 0 0 0-1.413zM16 23a1 1 0 0 0-1 1v4a1 1 0 0 0 2 0v-4a1 1 0 0 0-1-1m-6.363-2.05-2.825 2.825a.99.99 0 0 0 0 1.413.96.96 0 0 0 .7.3 1 1 0 0 0 .713-.3l2.825-2.825a1 1 0 0 0-1.413-1.413M9 16a1 1 0 0 0-1-1H4a1 1 0 0 0 0 2h4a1 1 0 0 0 1-1m-.775-9.187a1 1 0 0 0-1.412 1.412l2.824 2.825a1.013 1.013 0 0 0 1.413 0 1 1 0 0 0 0-1.413z"
    ></path>
  </svg>
);

export default SpinnerGap;
