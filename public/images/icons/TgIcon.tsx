import * as React from "react";
import { IconProps } from "@/shared/types/types";

const TgIcon = ({ width = 20, height = 20, color = "#0E84E3", className = "" }: IconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        fill="none"
        className={className}
        viewBox="0 0 20 20"
    >
        <path
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m6.876 10.54 7.023 6.179a.625.625 0 0 0 1.024-.328L17.86 3.563a.625.625 0 0 0-.836-.72L2.602 8.509c-.578.226-.5 1.07.11 1.195zM6.875 10.54l10.633-7.68"
        ></path>
        <path
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m10.383 13.625-2.438 2.438a.625.625 0 0 1-1.07-.438v-5.086"
        ></path>
    </svg>
);

export default TgIcon;
