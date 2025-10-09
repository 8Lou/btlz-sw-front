import * as React from "react";
import { IconProps } from "@/shared/types/types";

const SettingsIcon = ({ width = 20, height = 20, color = "#99A1B7", className = "" }: IconProps) => (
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
            d="M10 13.75a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5"
        ></path>
        <path
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.422 6.305q.283.405.492.851l2.024 1.125a8 8 0 0 1 .007 3.438l-2.03 1.125q-.21.447-.493.851l.039 2.32a8.1 8.1 0 0 1-2.976 1.727l-1.993-1.195a7 7 0 0 1-.984 0l-1.984 1.187a8 8 0 0 1-2.985-1.718l.04-2.313a6 6 0 0 1-.493-.86L2.063 11.72a8 8 0 0 1-.008-3.438l2.031-1.125a6 6 0 0 1 .492-.851l-.039-2.32a8.1 8.1 0 0 1 2.977-1.727l1.992 1.195q.493-.035.984 0l1.985-1.187a8 8 0 0 1 2.984 1.718z"
        ></path>
    </svg>
);

export default SettingsIcon;
