import React, {UIEvent} from 'react';
import {ProductCard} from './ProductCard';
import {ChartSection} from './ChartSection';
import {MetricRow} from './MetricRow';
import {ForecastBlock} from './ForecastBlock';
import {WarningsSection} from './WarningsSection';
import {TasksSection} from './TasksSection';
import {ActionsSection} from './ActionsSection';
import {MiniLineChart, MiniBarChart} from "@/shared/ui/chart";

interface CheckboxStates {
    considerBuyoutPercent: boolean;
    showByDays: boolean;
    showActualDataCharts: boolean;
}

interface MetricData {
    title: string;
    labels: [string, string];
    values: [string, string];
}

interface ChartData {
    title: string;
    metricName: string;
    chartData: number[];
    labels: string[];
    values: string[];
    valueColors?: string[];
    color: string;
}

interface ForecastData {
    values: [string, string];
    percent: [string, string];
    colors: [string, string];
}

interface DateData {
    date: string;
    headerBg: string;
    values: [string, string][];
}

interface ProductData {
    productId: string;
    imageSrc: string;
    warningsCount: number;
    organicPercent: string;
    searchAdsPercent: string;
    categoryAdsPercent: string;
    externalPercent: string;
    title: string;
    article: string;
    tags: string[];
}

interface ProductMetricsTableProps {
    checkboxStates: CheckboxStates;
    warningsOpen: boolean;
    onWarningsToggle: () => void;
    scrollRef: (el: HTMLDivElement | null) => void;
    onScroll: (e: UIEvent<HTMLDivElement>) => void;
    mockMetricsData: MetricData[];
    mockClicksData: ChartData[];
    mockMonthlyForecastData: ForecastData[];
    mockDatesData: DateData[];
    productData?: ProductData;
}

export const ProductMetricsTable: React.FC<ProductMetricsTableProps> = ({
    checkboxStates,
    warningsOpen,
    onWarningsToggle,
    scrollRef,
    onScroll,
    mockMetricsData,
    mockClicksData,
    mockMonthlyForecastData,
    mockDatesData,
    productData
}) => {
    return (
        <div className="px-4">
            <div
                ref={scrollRef}
                onScroll={onScroll}
                className="border-2 border-[#78829D] rounded-lg overflow-x-auto w-full scrollbar-hide"
            >
                <div className="flex min-w-max">
                    <div className="sticky left-0 z-20 bg-white border-r border-[#78829D] shrink-0 w-fit shadow-[4px_0_6px_-1px_rgba(0,0,0,0.1)]">
                        <div className="bg-white">
                            <div className="flex">
                                <ProductCard
                                    productId={productData?.productId || "197899146"}
                                    imageSrc={productData?.imageSrc || "/images/mock-images/mock-product-photo.png"}
                                    warningsCount={productData?.warningsCount || 46}
                                    onWarningsToggle={onWarningsToggle}
                                    organicPercent={productData?.organicPercent || "67%"}
                                    searchAdsPercent={productData?.searchAdsPercent || "15%"}
                                    categoryAdsPercent={productData?.categoryAdsPercent || "13%"}
                                    externalPercent={productData?.externalPercent || "0%"}
                                    title={productData?.title || "Трусы кружевные набор высокая посадка 5 штук"}
                                    article={productData?.article || "C_lace_n3"}
                                    tags={productData?.tags || ['Тег 1', 'Тег 2']}
                                />
                                {checkboxStates.showActualDataCharts && (
                                    <ChartSection chartsData={mockClicksData} />
                                )}
                                <div className="text-sm text-[#252F4A] border-l border-[#78829D]">
                                    {mockMetricsData.map((mock, index) => (
                                        <MetricRow
                                            key={index}
                                            title={mock.title}
                                            labels={mock.labels}
                                            values={mock.values}
                                            hasBorder={index !== mockMetricsData.length - 1}
                                        />
                                    ))}
                                </div>
                            </div>
                            {warningsOpen && (
                                <WarningsSection showActualDataCharts={checkboxStates.showActualDataCharts} />
                            )}
                        </div>
                    </div>
                    <div className="flex">
                        <div>
                            <div className="flex whitespace-nowrap">
                                <div>
                                    <div className="text-sm text-[#252F4A] border-r border-[#78829D]">
                                        {mockMetricsData.map((mock, index) => (
                                            <div key={index} className={`flex ${index !== mockMetricsData.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
                                                <div className="text-center">
                                                    <div className="w-[119px] h-[29.5px] p-1 border-b border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {mock.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className="bg-[#F1F1F4] w-[119px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {mock.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <ForecastBlock data={mockMonthlyForecastData} />
                                </div>
                                <div>
                                    <div className="text-sm text-[#252F4A] border-r border-[#78829D]">
                                        {mockMetricsData.map((mock, index) => (
                                            <div key={index} className={`flex ${index !== mockMetricsData.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
                                                <div className="text-center">
                                                    <div className="w-[119px] h-[29.5px] p-1 border-b border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {mock.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className="bg-[#F1F1F4] w-[119px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {mock.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {checkboxStates.showActualDataCharts && (
                                    <div>
                                        <div className="text-sm text-[#252F4A] border-r border-[#78829D]">
                                            {mockClicksData.map((mock, index) => (
                                                <div key={index} className={`flex text-sm text-[#252F4A] ${index !== mockClicksData.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
                                                    <div className="w-[149px] h-[59px] p-2 border-[#DBDFE9] flex items-center justify-center">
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
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <div>
                                    <div className="text-sm text-[#252F4A] border-r border-[#78829D]">
                                        <div className="w-3 h-[300px]"></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="text-sm text-[#252F4A] border-r border-[#78829D]">
                                        {mockMetricsData.map((mock, index) => (
                                            <div key={index} className={`flex ${index !== mockMetricsData.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
                                                <div className="text-center">
                                                    <div className="w-[119px] h-[29.5px] p-1 border-b border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {mock.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className="bg-[#F1F1F4] w-[119px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {mock.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-sm text-[#252F4A] border-r border-[#78829D]">
                                        {mockMetricsData.map((mock, index) => (
                                            <div key={index} className={`flex ${index !== mockMetricsData.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
                                                <div className="text-center">
                                                    <div className="w-[119px] h-[29.5px] p-1 border-b border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {mock.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className="bg-[#F1F1F4] w-[119px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {mock.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div className={`text-sm text-[#252F4A] ${checkboxStates.showByDays && 'border-r border-[#78829D]'}`}>
                                        {mockMetricsData.map((mock, index) => (
                                            <div key={index} className={`flex ${index !== mockMetricsData.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
                                                <div className="text-center">
                                                    <div className="w-[119px] h-[29.5px] p-1 border-b border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {mock.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className="bg-[#F1F1F4] w-[119px] h-[29.5px] p-1 border-[#DBDFE9] flex items-center justify-center">
                                                        <div className="text-sm text-[#252F4A]">
                                                            {mock.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            {warningsOpen && <TasksSection />}
                        </div>
                        {checkboxStates.showByDays && (
                            <div>
                                <div className="flex whitespace-nowrap">
                                    <div>
                                        <div className="text-sm text-[#252F4A] border-r border-[#78829D]">
                                            <div className="w-[12px] h-[300px]"></div>
                                        </div>
                                    </div>
                                    {mockDatesData.map((dateItem, dateIndex) => (
                                        <div key={dateIndex}>
                                            <div className={`text-sm text-[#252F4A] ${dateIndex !== mockDatesData.length - 1 ? 'border-r' : ''} border-[#78829D]`}>
                                                {dateItem.values.map((valuePair, index) => (
                                                    <div key={index} className={`flex ${index !== dateItem.values.length - 1 ? 'border-b' : ''} border-[#78829D]`}>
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
                                    ))}
                                </div>
                                {warningsOpen && <ActionsSection />}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

