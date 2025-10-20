import React from 'react';

interface WarningSectionProps {
    showActualDataCharts: boolean;
}

const warningItems = [
    "Lorem ipsum dolor sit amet consectetur. Pretium tortor enim eu faucibus nunc vel morbi eget",
    "Lorem ipsum dolor sit amet consectetur. Pretium tortor enim eu faucibus nunc vel morbi eget",
    "Lorem ipsum dolor sit amet consectetur. Pretium tortor enim eu faucibus nunc vel morbi eget",
    "Lorem ipsum dolor sit amet consectetur. Pretium tortor enim eu faucibus nunc vel morbi eget",
    "Lorem ipsum dolor sit amet consectetur. Pretium tortor enim eu faucibus nunc vel morbi eget"
];

export const WarningsSection: React.FC<WarningSectionProps> = ({ showActualDataCharts }) => {
    return (
        <div className={`max-h-[286px] text-xs ${showActualDataCharts ? 'w-full' : 'w-[905px]'}`}>
            <div className="font-medium flex justify-between px-4 py-[13px] bg-[#F8285A33]">
                Точки роста
                <div className="cursor-pointer text-[#762ADA]">
                    Смотреть все
                </div>
            </div>
            {warningItems.map((item, index) => (
                <div key={index} className="flex justify-between">
                    <div className={`w-full px-4 py-2 border-r ${index < warningItems.length - 1 ? 'border-b' : ''} border-[#DBDFE9]`}>
                        {item}
                    </div>
                    <div className={`w-full px-4 py-2 ${index < warningItems.length - 1 ? 'border-b' : ''} border-[#DBDFE9]`}>
                        {item}
                    </div>
                </div>
            ))}
        </div>
    );
};

