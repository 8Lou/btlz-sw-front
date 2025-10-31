import React, {UIEvent} from 'react';
import {ProductCard} from '@/app/rnp/components';
import {ChartSection} from '@/app/rnp/components';
import {MetricRow} from '@/app/rnp/components';
import {ForecastBlock} from '@/app/rnp/components';
import {WarningsSection} from '@/app/rnp/components';
import {TasksSection} from '@/app/rnp/components';
import {ActionsSection} from '@/app/rnp/components';
import {MiniChart} from "@/shared/ui/chart";
import styles from './ProductMetricsTable.module.scss';
import {CheckboxStates, MetricData, ChartData, DualChartData} from '../../types';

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
    chartDates?: string[];
    productData?: ProductData;
    mockChartFor30days: DualChartData[];
}

const ProductMetricsTableComponent: React.FC<ProductMetricsTableProps> = ({
    checkboxStates,
    warningsOpen,
    onWarningsToggle,
    scrollRef,
    onScroll,
    mockMetricsData,
    mockClicksData,
    mockMonthlyForecastData,
    mockDatesData,
    chartDates,
    productData,
    mockChartFor30days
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
                                <ProductCard
                                    productId={productData?.productId || "123456789"}
                                    imageSrc={productData?.imageSrc || ""}
                                    warningsCount={productData?.warningsCount || 0}
                                    onWarningsToggle={onWarningsToggle}
                                    organicPercent={productData?.organicPercent || "0%"}
                                    searchAdsPercent={productData?.searchAdsPercent || "0%"}
                                    categoryAdsPercent={productData?.categoryAdsPercent || "0%"}
                                    externalPercent={productData?.externalPercent || "0%"}
                                    title={productData?.title || "Заголовок"}
                                    article={productData?.article || "Артикул"}
                                    tags={productData?.tags || ['Тег']}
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
                            {warningsOpen && (
                                <WarningsSection showActualDataCharts={checkboxStates.showActualDataCharts} />
                            )}
                        </div>
                    </div>
                    <div className={styles.scrollableColumns}>
                        <div>
                            <div className={styles.scrollableColumn}>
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
                                        <div className={styles.chartsColumn}>
                                            {mockChartFor30days.map((mock, index) => (
                                                <div key={index} className={`${styles.chartRow} ${index === mockClicksData.length - 1 ? styles.chartRowLast : ''}`}>
                                                    <div className={styles.chartCell}>
                                                        <MiniChart
                                                            data={mock.chartData}
                                                            dates={chartDates}
                                                            metricName={mock.metricName}
                                                            color={mock.color}
                                                            type={mock.chartType}
                                                            secondaryData={mock.secondaryData}
                                                            secondaryMetricName={mock.secondaryMetricName}
                                                            secondaryColor={mock.secondaryColor}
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
                            </div>
                            {warningsOpen && <TasksSection />}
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
                                {warningsOpen && <ActionsSection />}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export const ProductMetricsTable = React.memo(ProductMetricsTableComponent, (prevProps, nextProps) => {
    // Возвращаем true, если пропсы равны (ре-рендер не нужен)
    // Возвращаем false, если пропсы изменились (нужен ре-рендер)
    
    // Проверяем критичные пропсы, изменение которых требует ре-рендера
    if (prevProps.warningsOpen !== nextProps.warningsOpen) return false;
    if (prevProps.productData !== nextProps.productData) return false;
    if (prevProps.onWarningsToggle !== nextProps.onWarningsToggle) return false;
    
    // Проверяем checkboxStates по полям
    if (prevProps.checkboxStates.showByDays !== nextProps.checkboxStates.showByDays) return false;
    if (prevProps.checkboxStates.showActualDataCharts !== nextProps.checkboxStates.showActualDataCharts) return false;
    if (prevProps.checkboxStates.considerBuyoutPercent !== nextProps.checkboxStates.considerBuyoutPercent) return false;
    
    // Проверяем массивы данных (сравнение по ссылке, т.к. они мемоизированы в родителе)
    if (prevProps.mockMetricsData !== nextProps.mockMetricsData) return false;
    if (prevProps.mockClicksData !== nextProps.mockClicksData) return false;
    if (prevProps.mockMonthlyForecastData !== nextProps.mockMonthlyForecastData) return false;
    if (prevProps.mockDatesData !== nextProps.mockDatesData) return false;
    if (prevProps.chartDates !== nextProps.chartDates) return false;
    if (prevProps.mockChartFor30days !== nextProps.mockChartFor30days) return false;
    
    // Все пропсы одинаковые - ре-рендер не нужен
    return true;
});
ProductMetricsTable.displayName = 'ProductMetricsTable';

