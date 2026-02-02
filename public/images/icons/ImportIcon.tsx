import * as React from "react";
import { IconProps } from '@/shared/types/types';

const ImportIcon = ({ width = 13, height = 13, color = '#4B5675', className = '' }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 13 13"
    className={className}
  >
    <path
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M.5 8.636v2.459c0 .373.158.73.44.993.28.264.662.412 1.06.412h9c.398 0 .78-.148 1.06-.412.282-.263.44-.62.44-.993V8.636M6.5.5v7.962m0 0L9.93 5.42M6.5 8.462 3.073 5.42"
    ></path>
  </svg>
);

export default ImportIcon;
