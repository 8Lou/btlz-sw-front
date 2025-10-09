import * as React from "react";
import { IconProps } from "@/shared/types/types";

const ChecklistIcon = ({ width = 20, height = 20, color = "#99A1B7", className = "" }: IconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        fill="none"
        className={className}
        viewBox="0 0 20 20"
    >
        <g clipPath="url(#clip0_11291_529)">
            <path
                fill={color}
                d="M10 2.027a7.973 7.973 0 1 1 0 15.946 7.973 7.973 0 0 1 0-15.946m-.792 9.235L6.59 8.636a.85.85 0 0 0-.563-.23.802.802 0 0 0-.563 1.364l3.18 3.189a.853.853 0 0 0 1.135 0l4.775-4.784a.802.802 0 0 0-.563-1.364.85.85 0 0 0-.562.23l-4.213 4.264M10.001.833A9.167 9.167 0 1 0 19.167 10 9.175 9.175 0 0 0 10.001.833"
            ></path>
        </g>
        <defs>
            <clipPath id="clip0_11291_529">
                <path fill="#fff" d="M0 0h20v20H0z"></path>
            </clipPath>
        </defs>
    </svg>
);

export default ChecklistIcon;
