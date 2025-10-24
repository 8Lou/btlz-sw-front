import * as React from "react";
import {IconProps} from "@/shared/types/types";

const InformationCircleContainedIcon = ({ width = 24, height = 24, color = '#000', className = '' }: IconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        fill="none"
        viewBox="0 0 24 24"
        className={className}
    >
        <path
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 12v4.8m0-8.358V8.4M2.4 12a9.6 9.6 0 1 1 19.2 0 9.6 9.6 0 0 1-19.2 0"
        ></path>
    </svg>
);

export default InformationCircleContainedIcon;
