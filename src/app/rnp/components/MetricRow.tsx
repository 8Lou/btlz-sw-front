import React from 'react';

interface MetricRowProps {
    title: string;
    labels: [string, string];
    values: [string, string];
    hasBorder?: boolean;
}

export const MetricRow: React.FC<MetricRowProps> = ({ 
    title, 
    labels, 
    values,
    hasBorder = true 
}) => {
    return (
        <div className={`flex ${hasBorder ? 'border-b' : ''} border-[#78829D]`}>
            <div className="w-[120px] h-[59px] px-4 py-2 border-r border-[#DBDFE9] flex items-center">
                <div className="font-semibold text-sm text-[#252F4A]">
                    {title}
                </div>
            </div>
            <div>
                <div className="w-[119px] h-[29.5px] pl-4 py-1 border-r border-b border-[#DBDFE9] flex items-center">
                    <div className="text-sm text-[#252F4A]">
                        {labels[0]}
                    </div>
                </div>
                <div className="bg-[#F1F1F4] w-[119px] h-[29.5px] pl-4 py-1 border-r border-[#DBDFE9] flex items-center">
                    <div className="text-sm text-[#252F4A]">
                        {labels[1]}
                    </div>
                </div>
            </div>
            <div className="text-center">
                <div className="w-[119px] h-[29.5px] p-1 border-b border-[#DBDFE9] flex items-center justify-center">
                    <div className="text-sm text-[#252F4A]">
                        {values[0]}
                    </div>
                </div>
                <div className="bg-[#F1F1F4] w-[119px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center">
                    <div className="text-sm text-[#252F4A]">
                        {values[1]}
                    </div>
                </div>
            </div>
        </div>
    );
};

