import * as React from "react";
import {IconProps} from "@/shared/types/types";

const SupportIcon = ({width = 20, height = 20, color = "#99A1B7", className = ""}: IconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        fill="none"
        viewBox="0 0 20 20"
        className={className}
    >
        <path
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15"
        ></path>
        <path
            fill={color}
            d="M10 14.688a.625.625 0 1 0 0-1.25.625.625 0 0 0 0 1.25"
        ></path>
        <path
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10 11.25v-.625a2.187 2.187 0 1 0-2.187-2.187"
        ></path>
    </svg>
);

export default SupportIcon;
