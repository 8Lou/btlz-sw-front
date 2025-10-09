import * as React from "react";
import { IconProps } from "@/shared/types/types";

const TelegramReportIcon = ({ width = 20, height = 20, color = "#99A1B7", className = "" }: IconProps) => (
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
            d="M11.94 18.964a1.99 1.99 0 0 1-1.792-1.1l-1.8-3.466a.6.6 0 0 1 1.059-.559l1.783 3.467a.833.833 0 0 0 1.508-.1l5-13.867a.83.83 0 0 0-.183-.875.83.83 0 0 0-.833-.2L2.807 7.214a.833.833 0 0 0-.109 1.534l4.875 2.558a.325.325 0 0 0 .4-.058l5.434-5.192a.59.59 0 0 1 .833 0 .617.617 0 0 1 0 .833l-5.417 5.175a1.52 1.52 0 0 1-1.783.267L2.148 9.823a2.03 2.03 0 0 1-1.083-1.959 2 2 0 0 1 1.342-1.791l13.866-4.95a1.98 1.98 0 0 1 2.075.508 2.03 2.03 0 0 1 .467 2.142l-5 13.866a2 2 0 0 1-1.767 1.342z"
        ></path>
    </svg>
);

export default TelegramReportIcon;
