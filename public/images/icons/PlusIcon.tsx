import * as React from "react";
import { IconProps } from "@/shared/types/types";

const PlusIcon = ({
  width = 14,
  height = 14,
  color = 'currentColor',
  className = '',
}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 14 14"
    fill="none"
    className={`inline-block align-middle shrink-0 ${className}`}
  >
    <path
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      fill="none"
      d="M7 2v10M2 7h10"
    />
  </svg>
);

export default PlusIcon;