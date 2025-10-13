import React from 'react';
import { MiniLineChart, MiniBarChart } from "@/shared/ui/chart";

interface ChartData {
    title: string;
    metricName: string;
    chartData: number[];
    labels: string[];
    values: string[];
    valueColors?: string[];
    color: string;
}

interface ChartSectionProps {
    chartsData: ChartData[];
}

export const ChartSection: React.FC<ChartSectionProps> = ({ chartsData }) => {
    return (
        <div className="mr-3 w-[460px] h-[300px] bg-[#F9F9F9] border-x border-[#78829D]">
            {chartsData.map((mock, index) => (
                <div key={index} className={`flex text-sm text-[#252F4A] ${index !== chartsData.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
                    <div className="w-[100px] h-[59px] pl-4 py-2 border-r border-[#DBDFE9] flex items-center">
                        <div className="text-sm font-medium text-[#252F4A]">
                            {mock.title}
                        </div>
                    </div>
                    <div className="w-[150px] h-[59px] p-2 border-r border-[#DBDFE9] flex items-center justify-center">
                        {index < 2 ? (
                            <MiniBarChart 
                                data={mock.chartData}
                                metricName={mock.metricName}
                                color={mock.color}
                                width={140}
                                height={50}
                            />
                        ) : (
                            <MiniLineChart 
                                data={mock.chartData}
                                metricName={mock.metricName}
                                color={mock.color}
                                width={140}
                                height={50}
                            />
                        )}
                    </div>
                    <div>
                        <div className={`w-[120px] h-[${mock.labels[1] ? 29.5 : 59}px] pl-4 py-1 border-r ${mock.labels[1] && 'border-b'} border-[#DBDFE9] flex items-center`}>
                            <div className="text-sm/4 text-[#252F4A]">
                                {mock.labels[0]}
                            </div>
                        </div>
                        {mock.labels[1] && (
                            <div className="w-[120px] h-[29.5px] pl-4 py-1 border-r border-[#DBDFE9] flex items-center">
                                <div className="text-sm text-[#252F4A]">
                                    {mock.labels[1]}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="text-center">
                        <div 
                        className={`w-[90px] h-[${mock.values[1] ? 29.5 : 59}px] p-1 ${mock.labels[1] && 'border-b'} border-[#DBDFE9] flex items-center justify-center`}
                        style={{ backgroundColor: mock.valueColors?.[0] || '' }}>
                            <div className="text-sm" >
                                {mock.values[0]}
                            </div>
                        </div>
                        {mock.values[1] && (
                            <div className="w-[90px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center"
                            style={{ backgroundColor: mock.valueColors?.[1] || '' }}>
                                <div className="text-sm" >
                                    {mock.values[1]}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

