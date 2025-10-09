import * as React from "react";
import { IconProps } from "@/shared/types/types";

const PrevIcon = ({ width = 20, height = 20, color = "#99A1B7", className = "" }: IconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        fill="none"
        className={className}
        viewBox="0 0 20 20"
    >
        <path
            fill={color}
            fillRule="evenodd"
            d="M5.959 2.633a.983.983 0 0 1 1.414 0l6.667 6.832c.39.4.39 1.049 0 1.45l-6.297 6.451c-.39.4-1.023.4-1.414 0-.39-.4-.39-1.049 0-1.449l5.59-5.727-5.96-6.107c-.39-.4-.39-1.05 0-1.45"
            clipRule="evenodd"
        ></path>
    </svg>
);

export default PrevIcon;
