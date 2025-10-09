import * as React from "react";
import {IconProps} from "@/shared/types/types";

const DownIcon = ({width = 14, height = 14, color = "#99A1B7", className = "" }: IconProps) => (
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
            d="M12.212 4.172a.683.683 0 0 1 0 .99L7.378 9.828a.744.744 0 0 1-1.026 0L1.787 5.421a.683.683 0 0 1 0-.99.744.744 0 0 1 1.025 0l4.053 3.912 4.321-4.171a.744.744 0 0 1 1.026 0"
            clipRule="evenodd"
        ></path>
    </svg>
);

export default DownIcon;
