import React from 'react';

interface ForecastData {
    values: [string, string];
    percent: [string, string];
    colors: [string, string];
}

interface ForecastBlockProps {
    data: ForecastData[];
}

export const ForecastBlock: React.FC<ForecastBlockProps> = ({ data }) => {
    return (
        <div className="text-sm text-[#252F4A] border-r border-[#78829D]">
            {data.map((mock, index) => (
                <div key={index} className={`flex ${index !== data.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
                    <div className="text-center">
                        <div className="w-[119px] h-[29.5px] p-1 border-b border-r border-[#DBDFE9] flex items-center justify-center">
                            <div className="text-sm text-[#252F4A]">
                                {mock.values[0]}
                            </div>
                        </div>
                        <div className="bg-[#F1F1F4] w-[119px] h-[29.5px] p-1 border-r border-[#DBDFE9] flex items-center justify-center">
                            <div className="text-sm text-[#252F4A]">
                                {mock.values[1]}
                            </div>
                        </div>
                    </div>
                    <div className="text-center">
                        <div className="w-[80px] h-[29.5px] p-1 border-b border-[#DBDFE9] flex items-center justify-center">
                            <div className="text-sm" style={{color: mock.colors[0]}}>
                                {mock.percent[0]}
                            </div>
                        </div>
                        <div className="bg-[#F1F1F4] w-[80px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center">
                            <div className="text-sm" style={{color: mock.colors[1]}}>
                                {mock.percent[1]}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

