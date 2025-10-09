import * as React from "react";
import {IconProps} from "@/shared/types/types";

const MyTokensIcon = ({ width = 20, height = 20, color = "#99A1B7", className = "" }: IconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        fill="none"
        viewBox="0 0 20 21"
        className={className}
    >
        <path
            fill={color}
            d="M5.749 10.416a.707.707 0 1 1 1.001 1.001l-2.54 2.541h13.289a.709.709 0 1 1 0 1.417H4.21l2.54 2.541a.707.707 0 1 1-1.001 1.001l-3.75-3.75a.707.707 0 0 1 0-1zm7.5-8.334a.71.71 0 0 1 1.001 0L18 5.832a.71.71 0 0 1 0 1.002l-3.75 3.75a.708.708 0 1 1-1.001-1.002l2.54-2.54H2.5a.708.708 0 0 1 0-1.417h13.29l-2.54-2.54a.71.71 0 0 1 0-1.003"
        ></path>
    </svg>
);

export default MyTokensIcon;
