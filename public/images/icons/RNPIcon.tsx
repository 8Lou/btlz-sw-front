import * as React from "react";
import { IconProps } from "@/shared/types/types";

const RNPIcon = ({ width = 20, height = 20, color = "#99A1B7", className = "" }: IconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        fill="none"
        className={className}
        viewBox="0 0 20 20"
    >
        <g clipPath="url(#clip0_11291_522)">
            <path
                fill={color}
                d="M10 19.167A9.167 9.167 0 1 1 19.168 10a9.175 9.175 0 0 1-9.166 9.167m0-17.055A7.888 7.888 0 1 0 17.889 10a7.896 7.896 0 0 0-7.887-7.888m-.852 13.32a1.1 1.1 0 0 1-.367-.06 1.05 1.05 0 0 1-.69-.98V11.27H6.965a1.048 1.048 0 0 1-.784-1.706l3.965-4.605a1.058 1.058 0 0 1 1.85.7v3.172h1.066a1.049 1.049 0 0 1 .793 1.705l-3.957 4.58a1.04 1.04 0 0 1-.75.315M7.443 10h1.841v3.769l3.275-3.692h-1.885V6.23z"
            ></path>
        </g>
        <defs>
            <clipPath id="clip0_11291_522">
                <path fill="#fff" d="M0 0h20v20H0z"></path>
            </clipPath>
        </defs>
    </svg>
);

export default RNPIcon;
