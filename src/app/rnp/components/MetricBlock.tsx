import React from 'react';
import InfoTooltip from "@/shared/ui/tooltip/InfoTooltip";

interface MetricData {
    title: string;
    labels: [string, string];
    values: [string, string];
}

interface MetricBlockProps {
    header: string;
    metrics: MetricData[];
    tooltipText?: string;
}

export const MetricBlock: React.FC<MetricBlockProps> = ({ 
    header, 
    metrics,
    tooltipText = "Доп. информация"
}) => {
    return (
        <div>
            <div className="sticky top-0 z-30 w-[120px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-r border-[#78829D] shadow-sm">
                {header}
                <InfoTooltip text={tooltipText} position="bottom"/>
            </div>
            <div className="text-sm text-[#252F4A] border-r border-[#78829D]">
                {metrics.map((metric, index) => (
                    <div key={index} className={`flex ${index !== metrics.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
                        <div className="text-center">
                            <div className="w-[119px] h-[29.5px] p-1 border-b border-[#DBDFE9] flex items-center justify-center">
                                <div className="text-sm text-[#252F4A]">
                                    {metric.values[0]}
                                </div>
                            </div>
                            <div className="bg-[#F1F1F4] w-[119px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center">
                                <div className="text-sm text-[#252F4A]">
                                    {metric.values[1]}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

