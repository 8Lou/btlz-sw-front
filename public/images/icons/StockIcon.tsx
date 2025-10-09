import * as React from "react";
import { IconProps } from "@/shared/types/types";

const StockIcon = ({ width = 20, height = 20, color = "#99A1B7", className = "" }: IconProps) => (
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
            d="M7.523 13.1a.6.6 0 0 1-.44-.183.623.623 0 0 1 0-.88l4.986-4.987a.623.623 0 0 1 .88.88l-4.986 4.987a.62.62 0 0 1-.44.183m0-6.44a.831.831 0 1 0 0 1.661.831.831 0 0 0 0-1.662m4.986 4.986a.831.831 0 1 0 0 1.662.831.831 0 0 0 0-1.662m-5.817 7.287a5.576 5.576 0 0 1-5.618-5.542l-.033-6.732a5.576 5.576 0 0 1 5.543-5.592h6.764a5.576 5.576 0 0 1 5.61 5.51v6.714a5.584 5.584 0 0 1-5.543 5.61zM13.34 2.28H6.576a4.34 4.34 0 0 0-4.288 4.38v6.714a4.34 4.34 0 0 0 4.404 4.313h6.764a4.34 4.34 0 0 0 4.288-4.38V6.593a4.3 4.3 0 0 0-1.288-3.05A4.24 4.24 0 0 0 13.34 2.28"
        ></path>
    </svg>
);

export default StockIcon;
