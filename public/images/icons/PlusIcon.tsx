import * as React from "react";
import {IconProps} from "@/shared/types/types";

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
        fill="none"
        viewBox="0 0 16 16"
        className={className}
    >
        <path
            fill={color}
            fillRule="evenodd"
            d="M8 3.333c.369 0 .667.299.667.667v3.333h3.334a.667.667 0 0 1 0 1.334H8.667V12a.667.667 0 1 1-1.333 0V8.667H4.001a.667.667 0 0 1 0-1.334h3.333V4c0-.368.298-.667.667-.667"
            clipRule="evenodd"
        ></path>
    </svg>
);

export default PlusIcon;
