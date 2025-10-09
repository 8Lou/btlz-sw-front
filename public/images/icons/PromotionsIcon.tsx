import * as React from "react";
import { IconProps } from "@/shared/types/types";

const PromotionsIcon = ({ width = 20, height = 20, color = "#99A1B7", className = "" }: IconProps) => (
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
            d="M16.34 1.667a.655.655 0 0 0-.647.646v2.302A7.914 7.914 0 0 0 2.252 8.362a.64.64 0 0 0 .487.773q.075.012.151 0a.65.65 0 0 0 .63-.504 6.611 6.611 0 0 1 11.29-3.067h-2.427a.655.655 0 0 0 0 1.311h3.957a.655.655 0 0 0 .655-.655V2.313a.655.655 0 0 0-.655-.646M17.247 10.924a.655.655 0 0 0-.765.513 6.62 6.62 0 0 1-11.383 3.116h2.52a.655.655 0 1 0 0-1.302H3.974a.656.656 0 0 0-.656.656v3.771a.655.655 0 1 0 1.31 0v-1.755a7.922 7.922 0 0 0 13.13-4.2.666.666 0 0 0-.511-.799"
        ></path>
    </svg>
);

export default PromotionsIcon;
