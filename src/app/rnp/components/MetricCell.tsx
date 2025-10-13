import React from 'react';

interface MetricCellProps {
    value: string;
    isGray?: boolean;
    className?: string;
}

export const MetricCell: React.FC<MetricCellProps> = ({ value, isGray = false, className = '' }) => {
    return (
        <div
            className={`w-[119px] h-[29.5px] p-1 flex items-center justify-center ${
                isGray ? 'bg-[#F1F1F4]' : ''
            } ${className}`}
        >
            <div className="text-sm text-[#252F4A]">
                {value}
            </div>
        </div>
    );
};

