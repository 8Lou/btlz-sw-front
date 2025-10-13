import React from 'react';
import InfoTooltip from "@/shared/ui/tooltip/InfoTooltip";

interface DateColumnProps {
    date: string;
    headerBg: string;
    values: [string, string][];
    isLast?: boolean;
}

export const DateColumn: React.FC<DateColumnProps> = ({ 
    date, 
    headerBg, 
    values,
    isLast = false 
}) => {
    return (
        <div>
            <div
                className={`sticky top-0 z-30 w-[120px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs border-b ${!isLast ? 'border-r' : ''} border-[#78829D] text-[#4B5675] shadow-sm`}
                style={{ backgroundColor: headerBg }}
            >
                {date}
                <InfoTooltip text="Доп. информация" position="bottom"/>
            </div>
            <div className={`text-sm text-[#252F4A] ${!isLast ? 'border-r' : ''} border-[#78829D]`}>
                {values.map((valuePair, index) => (
                    <div key={index} className={`flex ${index !== values.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
                        <div className="text-center">
                            <div className="bg-[#EAFFF1] w-[119px] h-[29.5px] p-1 border-b border-[#DBDFE9] flex items-center justify-center">
                                <div className="text-sm text-[#252F4A]">
                                    {valuePair[0]}
                                </div>
                            </div>
                            <div className="bg-[#FFEEF3] w-[119px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center">
                                <div className="text-sm text-[#252F4A]">
                                    {valuePair[1]}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

