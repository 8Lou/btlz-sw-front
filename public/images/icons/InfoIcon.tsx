import * as React from "react";
import {IconProps} from "@/shared/types/types";

const InfoIcon = ({ width = 15, height = 15, color = "#CCCED2", className = "" }: IconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        fill="none"
        viewBox="0 0 15 16"
        className={className}
    >
        <path
            fill={color}
            d="M7.5 1.906A6.094 6.094 0 1 0 13.594 8 6.106 6.106 0 0 0 7.5 1.906m0 9.844a.703.703 0 1 1 0-1.406.703.703 0 0 1 0 1.406m.469-2.865v.053a.469.469 0 1 1-.938 0v-.47A.47.47 0 0 1 7.5 8a1.172 1.172 0 1 0-1.172-1.172.469.469 0 1 1-.937 0 2.11 2.11 0 1 1 2.578 2.057"
        ></path>
    </svg>
);

export default InfoIcon;
