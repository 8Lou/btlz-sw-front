import * as React from "react";
import { IconProps } from "@/shared/types/types";

const PlusIcon = ({
  width = 16,
  height = 16,
  color = '#762ADA',
  className = '',
}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 14 14"
    fill="none"
    className={className}
    style={{ 
      display: 'inline-block',
      verticalAlign: 'middle',
      flexShrink: 0,
      // marginRight: '8px',
    }}
  >
    {/* Правильный плюс */}
    <path
      fill={color}
      d="M7 1a1 1 0 0 0-1 1v4H2a1 1 0 1 0 0 2h4v4a1 1 0 1 0 2 0V8h4a1 1 0 1 0 0-2H8V2a1 1 0 0 0-1-1z"
    />
  </svg>
);

export default PlusIcon;