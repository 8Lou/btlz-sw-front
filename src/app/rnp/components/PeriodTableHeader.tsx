import React from 'react';
import InfoTooltip from "@/shared/ui/tooltip/InfoTooltip";

interface CheckboxStates {
    considerBuyoutPercent: boolean;
    showByDays: boolean;
    showActualDataCharts: boolean;
}

interface DateData {
    date: string;
    headerBg: string;
    values: [string, string][];
}

interface PeriodTableHeaderProps {
    checkboxStates: CheckboxStates;
    mockDatesData: DateData[];
    scrollRef: (el: HTMLDivElement | null) => void;
    onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
}

export const PeriodTableHeader: React.FC<PeriodTableHeaderProps> = ({
    checkboxStates,
    mockDatesData,
    scrollRef,
    onScroll
}) => {
    return (
        <div className="sticky top-0 z-40 bg-white px-4">
            <div
                ref={scrollRef}
                onScroll={onScroll}
                className="border-2 border-b-0 border-[#78829D] rounded-t-lg overflow-x-auto w-full scrollbar-hide"
            >
                <div className="flex min-w-max">
                    <div className="sticky left-0 z-20 bg-white border-r border-[#78829D] shrink-0 w-fit shadow-[4px_0_6px_-1px_rgba(0,0,0,0.1)]">
                        <div className="bg-white">
                            <div 
                                className="flex justify-between font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-[#78829D]"
                                style={{ width: checkboxStates.showActualDataCharts ? '1153px' : '681px' }}
                            >
                                <div className="px-4 py-[11.5px]">
                                    Показатели актуальные
                                </div>
                                <div className="flex gap-1 items-center w-[120px] px-4 py-[11.5px] border-l border-[#DBDFE9]">
                                    План день
                                    <InfoTooltip text="Доп. информация" position="bottom"/>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex whitespace-nowrap">
                        <div className="w-[120px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-r border-[#78829D]">
                            План месяц
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className="w-[200px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-r border-[#78829D]">
                            Прогноз мес.
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className="w-[120px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-r border-[#78829D]">
                            Факт месяц
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        {checkboxStates.showActualDataCharts && (
                            <div className="w-[150px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-r border-[#78829D]">
                                График 30 дней
                                <InfoTooltip text="Доп. информация" position="bottom"/>
                            </div>
                        )}
                        <div className="w-[13px] h-[40px] bg-[#F1F1F4] border-b border-r border-[#78829D]"/>
                        <div className="w-[120px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-r border-[#78829D]">
                            3 Нед
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className="w-[120px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-r border-[#78829D]">
                            1 Нед
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className="w-[119px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs text-[#090E1C] bg-[#F1F1F4] border-b border-[#78829D]">
                            Дин. Нед.
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        {checkboxStates.showByDays && (
                            <>
                                <div className="w-[14px] h-[40px] bg-[#F1F1F4] border-b border-x border-[#78829D]"/>
                                {mockDatesData.map((dateItem, dateIndex) => (
                                    <div
                                        key={dateIndex}
                                        className={`w-[120px] px-4 py-[11.5px] flex gap-1 items-center font-medium text-xs border-b ${dateIndex !== mockDatesData.length - 1 ? 'border-r' : ''} border-[#78829D] text-[#4B5675]`}
                                        style={{ backgroundColor: dateItem.headerBg }}
                                    >
                                        {dateItem.date}
                                        <InfoTooltip text="Доп. информация" position="bottom"/>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

