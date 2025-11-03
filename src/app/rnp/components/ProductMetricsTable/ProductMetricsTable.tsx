import React, {UIEvent, useEffect, useRef, useState} from 'react';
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
    metricsData: MetricData[];
    clicksData: ChartData[];
    monthlyForecastData: ForecastData[];
    datesData: DateData[];
    chartDates?: string[];
    productData?: ProductData;
    chartFor30days: DualChartData[];
    warnings?: string[];
    tasks?: { action: string; dateTo: string; responsiblePerson: string }[];
    actionLog?: { date: string | Date; actionLog: string[] }[];
}

const LazyCharts: React.FC<{ charts: DualChartData[]; dates?: string[] }> = ({ charts, dates }) => {
    const refs = useRef<Array<HTMLDivElement | null>>([]);
    const [visible, setVisible] = useState<Set<number>>(new Set());

    useEffect(() => {
        if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
            setVisible(new Set(charts.map((_, i) => i)));
            return;
        }
        const obs = new IntersectionObserver((entries) => {
            setVisible(prev => {
                const next = new Set(prev);
                entries.forEach(entry => {
                    const idxStr = (entry.target as HTMLElement).getAttribute('data-chart-index');
                    if (!idxStr) return;
                    const idx = parseInt(idxStr, 10);
                    if (!isNaN(idx) && entry.isIntersecting) next.add(idx);
                });
                return next;
            });
        }, { rootMargin: '200px', threshold: 0.01 });

        refs.current.forEach((el, i) => {
            if (el) {
                el.setAttribute('data-chart-index', String(i));
                obs.observe(el);
            }
        });
        return () => obs.disconnect();
    }, [charts.length]);

    return (
        <>
            {charts.map((item, index) => (
                <div key={index} className={`${styles.chartRow} ${index === charts.length - 1 ? styles.chartRowLast : ''}`}>
                    <div className={styles.chartCell} ref={(el) => { refs.current[index] = el; }}>
                        {visible.has(index) ? (
                            <MiniChart
                                data={item.chartData}
                                dates={dates}
                                metricName={item.metricName}
                                color={item.color}
                                type={item.chartType}
                                secondaryData={item.secondaryData}
                                secondaryMetricName={item.secondaryMetricName}
                                secondaryColor={item.secondaryColor}
                            />
                        ) : (
                            <div style={{ height: 64 }} />
                        )}
                    </div>
                </div>
            ))}
        </>
    );
};

const ProductMetricsTableComponent: React.FC<ProductMetricsTableProps> = ({
    checkboxStates,
    warningsOpen,
    onWarningsToggle,
    scrollRef,
    onScroll,
    metricsData,
    clicksData,
    monthlyForecastData,
    datesData,
    chartDates,
    productData,
    chartFor30days,
    warnings,
    tasks,
    actionLog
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
                        
                                    <ChartSection chartsData={clicksData} checkboxStates={checkboxStates} />
                                
                                <div className={styles.metricsSection}>
                                    {metricsData.map((item, index) => (
                                        <MetricRow
                                            key={index}
                                            title={item.title}
                                            labels={item.labels}
                                            values={item.values}
                                            hasBorder={index !== metricsData.length - 1}
                                        />
                                    ))}
                                </div>
                            </div>
                            {warningsOpen && (
                                <WarningsSection showActualDataCharts={checkboxStates.showActualDataCharts} warnings={warnings} />
                            )}
                        </div>
                    </div>
                    <div className={styles.scrollableColumns}>
                        <div>
                            <div className={styles.scrollableColumn}>
                                <div>
                                    <div className={styles.metricsColumn}>
                                        {metricsData.map((item, index) => (
                                            <div key={index} className={`${styles.metricRow} ${index === metricsData.length - 1 ? styles.metricRowLast : ''}`}>
                                                <div className={styles.metricCell}>
                                                    <div className={styles.metricCellTop}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className={styles.metricCellBottom}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <ForecastBlock data={monthlyForecastData} />
                                </div>
                                <div>
                                    <div className={styles.metricsColumn}>
                                        {metricsData.map((item, index) => (
                                            <div key={index} className={`${styles.metricRow} ${index === metricsData.length - 1 ? styles.metricRowLast : ''}`}>
                                                <div className={styles.metricCell}>
                                                    <div className={styles.metricCellTop}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className={styles.metricCellBottom}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                    <div>
                                    <div className={styles.chartsColumn}>
                                        <LazyCharts
                                            charts={chartFor30days}
                                            dates={chartDates}
                                        />
                                    </div>
                                    </div>
                                <div>
                                    <div className={styles.spacerColumn}>
                                        <div className={styles.spacer}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className={styles.metricsColumn}>
                                        {metricsData.map((item, index) => (
                                            <div key={index} className={`${styles.metricRow} ${index === metricsData.length - 1 ? styles.metricRowLast : ''}`}>
                                                <div className={styles.metricCell}>
                                                    <div className={styles.metricCellTop}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className={styles.metricCellBottom}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div className={styles.metricsColumn}>
                                        {metricsData.map((item, index) => (
                                            <div key={index} className={`${styles.metricRow} ${index === metricsData.length - 1 ? styles.metricRowLast : ''}`}>
                                                <div className={styles.metricCell}>
                                                    <div className={styles.metricCellTop}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className={styles.metricCellBottom}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div className={styles.metricsColumn}>
                                        {metricsData.map((item, index) => (
                                            <div key={index} className={`${styles.metricRow} ${index === metricsData.length - 1 ? styles.metricRowLast : ''}`}>
                                                <div className={styles.metricCell}>
                                                    <div className={styles.metricCellTop}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className={styles.metricCellBottom}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div className={`${styles.lastColumn} ${checkboxStates.showByDays ? styles.lastColumnWithBorder : ''}`}>
                                        {metricsData.map((item, index) => (
                                            <div key={index} className={`${styles.metricRow} ${index === metricsData.length - 1 ? styles.metricRowLast : ''}`}>
                                                <div className={styles.metricCell}>
                                                    <div className={styles.metricCellTop}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[0]}
                                                        </div>
                                                    </div>
                                                    <div className={styles.metricCellBottom}>
                                                        <div className={styles.metricValue}>
                                                            {item.values[1]}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            {warningsOpen && <TasksSection tasks={tasks} />}
                        </div>
                        {checkboxStates.showByDays && (
                            <div>
                                <div className={styles.daysSection}>
                                    <div>
                                        <div className={styles.daysSpacerColumn}>
                                            <div className={styles.daysSpacer}></div>
                                        </div>
                                    </div>
                                    {datesData.map((dateItem, dateIndex) => (
                                        <div key={dateIndex}>
                                            <div className={`${styles.dateColumn} ${dateIndex === datesData.length - 1 ? styles.dateColumnLast : ''}`}>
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
                                {warningsOpen && (
                                    <ActionsSection
                                        actionLog={actionLog?.map(item => ({
                                            date: typeof item.date === 'string' ? item.date : item.date.toISOString().slice(0, 10),
                                            actionLog: item.actionLog
                                        }))}
                                    />
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export const ProductMetricsTable = React.memo(ProductMetricsTableComponent, (prevProps, nextProps) => {
    if (prevProps.warningsOpen !== nextProps.warningsOpen) return false;
    if (prevProps.productData !== nextProps.productData) return false;
    if (prevProps.onWarningsToggle !== nextProps.onWarningsToggle) return false;
    if (prevProps.checkboxStates.showByDays !== nextProps.checkboxStates.showByDays) return false;
    if (prevProps.checkboxStates.showActualDataCharts !== nextProps.checkboxStates.showActualDataCharts) return false;
    if (prevProps.checkboxStates.considerBuyoutPercent !== nextProps.checkboxStates.considerBuyoutPercent) return false;
    if (prevProps.metricsData !== nextProps.metricsData) return false;
    if (prevProps.clicksData !== nextProps.clicksData) return false;
    if (prevProps.monthlyForecastData !== nextProps.monthlyForecastData) return false;
    if (prevProps.datesData !== nextProps.datesData) return false;
    if (prevProps.chartDates !== nextProps.chartDates) return false;
    if (prevProps.chartFor30days !== nextProps.chartFor30days) return false;

    return true;
});
ProductMetricsTable.displayName = 'ProductMetricsTable';

