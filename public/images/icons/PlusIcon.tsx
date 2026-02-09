import * as React from "react";
import {IconProps} from "@/shared/types/types";

const PlusIcon = ({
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
    viewBox="0 0 14 14"
    className={className}
  >
    <path
      fill={color}
      fillRule="evenodd"
      d="M1.75 7c0-.37.272-.67.607-.67h9.286c.335 0 .607.3.607.67s-.272.67-.607.67H2.357c-.335 0-.607-.3-.607-.67"
      clipRule="evenodd"
    ></path>
    <path
      fill={color}
      fillRule="evenodd"
      d="M7 12.25c-.37 0-.67-.272-.67-.607V2.357c0-.335.3-.607.67-.607s.67.272.67.607v9.286c0 .335-.3.607-.67.607"
      clipRule="evenodd"
    ></path>
  </svg>
);

export default PlusIcon;
