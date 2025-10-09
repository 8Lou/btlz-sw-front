import * as React from "react";
import { IconProps } from "@/shared/types/types";

const NextIcon = ({ width = 20, height = 20, color = "#99A1B7", className = "" }: IconProps) => (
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
            d="M14.04 17.366c-.39.4-1.024.4-1.414 0l-6.667-6.831c-.39-.4-.39-1.05 0-1.45l6.296-6.452a.983.983 0 0 1 1.414 0c.39.4.39 1.05 0 1.45L8.08 9.81l5.96 6.107c.39.4.39 1.05 0 1.45"
            clipRule="evenodd"
        ></path>
    </svg>
);

export default NextIcon;
