import * as React from "react";
import { IconProps } from "@/shared/types/types";

const SquareMinusIcon = ({
    width = 18,
    height = 18,
    color = 'var(--color-primary-500)',
    className = '',
}: IconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        fill="none"
        viewBox="0 0 18 18"
        className={className}
    >
        <rect
            x="1"
            y="1"
            width="16"
            height="16"
            rx="2"
            fill="none"
            stroke={color}
            strokeWidth="2"
        />
        <path
            d="M5 9H13"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
        />
    </svg>
);

export default SquareMinusIcon;