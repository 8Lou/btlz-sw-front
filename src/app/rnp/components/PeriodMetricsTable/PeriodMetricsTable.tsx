import React, {UIEvent} from 'react';
import {FilterPanel} from '../FilterPanel';
import {MetricRow} from '../MetricRow';
import {ChartSection} from '../ChartSection';
import {ForecastBlock} from '../ForecastBlock';
import {MiniChart} from "@/shared/ui/chart";
import styles from './PeriodMetricsTable.module.scss';
import { CheckboxStates, MetricData, ChartData } from '../../types';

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

interface PeriodMetricsTableProps {
    checkboxStates: CheckboxStates;
    onCheckboxChange: (key: keyof CheckboxStates) => (checked: boolean) => void;
    scrollRef: (el: HTMLDivElement | null) => void;
    onScroll: (e: UIEvent<HTMLDivElement>) => void;
    mockMetricsData: MetricData[];
    mockClicksData: ChartData[];
    mockMonthlyForecastData: ForecastData[];
    mockDatesData: DateData[];
}

export const PeriodMetricsTable: React.FC<PeriodMetricsTableProps> = ({
    checkboxStates,
    onCheckboxChange,
    scrollRef,
    onScroll,
    mockMetricsData,
    mockClicksData,
    mockMonthlyForecastData,
    mockDatesData
}) => {
    return (
        <div className={styles.container}>
            <div
                ref={scrollRef}
                onScroll={onScroll}
                className={styles.scrollContainer}
            >
                <div className={styles.flexContainer}>
                    <div className={styles.stickyColumn}>
                        <div className={styles.stickyColumnContent}>
                            <div className={styles.stickyColumnInner}>
                                <FilterPanel
                                    checkboxStates={checkboxStates}
                                    onCheckboxChange={onCheckboxChange}
                                />
                                <ChartSection chartsData={mockClicksData} checkboxStates={checkboxStates} />
                                <div className={styles.metricsSection}>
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
                        </div>
                    </div>
                    <div className={styles.scrollableColumns}>
                        <div>
                            <div className={styles.metricsColumn}>
                                {mockMetricsData.map((mock, index) => (
                                    <div key={index} className={`${styles.metricRow} ${index === mockMetricsData.length - 1 ? styles.metricRowLast : ''}`}>
                                        <div className={styles.metricCell}>
                                            <div className={styles.metricCellTop}>
                                                <div className={styles.metricValue}>
                                                    {mock.values[0]}
                                                </div>
                                            </div>
                                            <div className={styles.metricCellBottom}>
                                                <div className={styles.metricValue}>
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
                            <div>
                                <div className={styles.chartsColumn}>
                                    {mockClicksData.map((mock, index) => (
                                        <div key={index} className={`${styles.chartRow} ${index === mockClicksData.length - 1 ? styles.chartRowLast : ''}`}>
                                            <div className={styles.chartCell}>
                                                <MiniChart
                                                    data={mock.chartData}
                                                    metricName={mock.metricName}
                                                    color={mock.color}
                                                    width={140}
                                                    height={50}
                                                    type={mock.chartType}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        <div>
                            <div className={styles.spacerColumn}>
                                <div className={styles.spacer}></div>
                            </div>
                        </div>
                        <div>
                            <div className={styles.metricsColumn}>
                                {mockMetricsData.map((mock, index) => (
                                    <div key={index} className={`${styles.metricRow} ${index === mockMetricsData.length - 1 ? styles.metricRowLast : ''}`}>
                                        <div className={styles.metricCell}>
                                            <div className={styles.metricCellTop}>
                                                <div className={styles.metricValue}>
                                                    {mock.values[0]}
                                                </div>
                                            </div>
                                            <div className={styles.metricCellBottom}>
                                                <div className={styles.metricValue}>
                                                    {mock.values[1]}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className={styles.metricsColumn}>
                                {mockMetricsData.map((mock, index) => (
                                    <div key={index} className={`${styles.metricRow} ${index === mockMetricsData.length - 1 ? styles.metricRowLast : ''}`}>
                                        <div className={styles.metricCell}>
                                            <div className={styles.metricCellTop}>
                                                <div className={styles.metricValue}>
                                                    {mock.values[0]}
                                                </div>
                                            </div>
                                            <div className={styles.metricCellBottom}>
                                                <div className={styles.metricValue}>
                                                    {mock.values[1]}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className={`${styles.lastColumn} ${checkboxStates.showByDays ? styles.lastColumnWithBorder : ''}`}>
                                {mockMetricsData.map((mock, index) => (
                                    <div key={index} className={`${styles.metricRow} ${index === mockMetricsData.length - 1 ? styles.metricRowLast : ''}`}>
                                        <div className={styles.metricCell}>
                                            <div className={styles.metricCellTop}>
                                                <div className={styles.metricValue}>
                                                    {mock.values[0]}
                                                </div>
                                            </div>
                                            <div className={styles.metricCellBottom}>
                                                <div className={styles.metricValue}>
                                                    {mock.values[1]}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        {checkboxStates.showByDays && (
                            <div>
                                <div className={styles.daysSection}>
                                    <div>
                                        <div className={styles.daysSpacerColumn}>
                                            <div className={styles.daysSpacer}></div>
                                        </div>
                                    </div>
                                    {mockDatesData.map((dateItem, dateIndex) => (
                                        <div key={dateIndex}>
                                            <div className={`${styles.dateColumn} ${dateIndex === mockDatesData.length - 1 ? styles.dateColumnLast : ''}`}>
                                                {dateItem.values.map((valuePair, index) => (
                                                    <div key={index} className={`${styles.dateRow} ${index === dateItem.values.length - 1 ? styles.dateRowLast : ''}`}>
                                                        <div className={styles.dateCell}>
                                                            <div className={styles.dateCellTop}>
                                                                <div className={styles.dateValue}>
                                                                    {valuePair[0]}
                                                                </div>
                                                            </div>
                                                            <div className={styles.dateCellBottom}>
                                                                <div className={styles.dateValue}>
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
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

