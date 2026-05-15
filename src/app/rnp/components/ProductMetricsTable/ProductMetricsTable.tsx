import React, { useEffect, useRef, useState } from 'react';
import { ProductCard } from '@/app/rnp/components';
import { ChartSection } from '@/app/rnp/components';
import { MetricRow } from '@/app/rnp/components';
import { ForecastBlock } from '@/app/rnp/components';
import { WarningsSection } from '@/app/rnp/components';
import { TasksSection } from '@/app/rnp/components';
import { TasksSectionLegacy } from '@/app/rnp/components';
import { ActionsSection } from '@/app/rnp/components';
import { ActionsSectionLegacy } from '@/app/rnp/components';
import { MiniChart } from '@/shared/ui/chart';
import styles from './ProductMetricsTable.module.scss';
import {
  CheckboxStates,
  MetricData,
  ChartData,
  DualChartData,
  DynamicsData,
  MonthData,
  ApiTaskItem,
  DateData,
  WeekSummaryData,
} from '../../types';
import { useTableCellSelection } from '@/hooks/useTableCellSelection';
import clsx from 'clsx';
import useChartAdaptiveResize from '@/hooks/useChartAdaptiveResize';
import { RnpFiltersData } from '@/app/rnp/components';
import { BuyoutType, DrrType, CheckType } from '@/app/rnp/types';
import { DEFAULT_FILTERS } from '@/app/rnp/consts/consts';
import { ProductData } from '../../[id]/page';
import { useFeatureFlag } from '@/features/feature-flags';

export const TITLE_KEYWORDS = {
  PRICE: 'цена',
  BUYOUT: 'выкуп',
  ADVERTISING: 'реклама',
  PROFIT: 'прибыль',
} as const;

const FILTER_VALUES = {
  PRICE: {
    WITHOUT_SPP: 'до СПП',
    WITH_SPP: 'с СПП',
  },
  BUYOUT: {
    FACT: 'Факт',
    EXPECTED: 'Прогноз',
  },
  ADVERTISING: {
    ORDERS: 'Заказы',
    BUYOUTS: 'Выкупы',
  },
} as const;

export const getActiveFilterValue = (
  title: string,
  linkButtonTitle: [string, string],
  filters: { buyoutType?: BuyoutType; drrType?: DrrType; checkType?: CheckType },
): string => {
  const titleLower = title.toLowerCase();
  const buyoutType = filters.buyoutType ?? DEFAULT_FILTERS.buyoutType;
  const drrType = filters.drrType ?? DEFAULT_FILTERS.drrType;
  const checkType = filters.checkType ?? DEFAULT_FILTERS.checkType;

  if (titleLower.includes(TITLE_KEYWORDS.PRICE)) {
    return checkType === CheckType.WITHOUT_SPP
      ? FILTER_VALUES.PRICE.WITHOUT_SPP
      : FILTER_VALUES.PRICE.WITH_SPP;
  }

  if (titleLower.includes(TITLE_KEYWORDS.BUYOUT)) {
    return buyoutType === BuyoutType.FACT
      ? FILTER_VALUES.BUYOUT.FACT
      : FILTER_VALUES.BUYOUT.EXPECTED;
  }

  if (titleLower.includes(TITLE_KEYWORDS.ADVERTISING)) {
    return drrType === DrrType.ORDERS
      ? FILTER_VALUES.ADVERTISING.ORDERS
      : FILTER_VALUES.ADVERTISING.BUYOUTS;
  }

  return linkButtonTitle[0];
};

interface ForecastData {
  values: [string, string];
  percent: [string, string];
  colors: [string, string];
}

interface ProductMetricsTableProps {
  checkboxStates: CheckboxStates;
  warningsOpen: boolean;
  onWarningsToggle: () => void;
  clicksData: ChartData[];
  dayPlanData: MetricData[];
  monthPlanData: MonthData[];
  monthlyForecastData: ForecastData[];
  factMonthData: MonthData[];
  chartFor30days: DualChartData[];
  week1Data: MetricData[];
  week2Data: MetricData[];
  week3Data: MetricData[];
  dynamicsData: DynamicsData[];
  datesData: DateData[];
  weekSummaryData: WeekSummaryData[];
  chartDates?: string[];
  productData?: ProductData;
  warnings?: Array<{ problem: string; indicator: string }>;
  tasks?: ApiTaskItem[];
  nmId?: number;
  actionLog?: { date: string | Date; actionLog: string[] }[];
  currentFiltersData?: RnpFiltersData | null;
  onTagsChange?: () => void;
}

const LazyCharts: React.FC<{ charts: DualChartData[]; dates?: string[] }> = ({ charts, dates }) => {
  const refs = useRef<Array<HTMLDivElement | null>>([]);
  const [visible, setVisible] = useState<Set<number>>(new Set());
  const chartDimensions = useChartAdaptiveResize();

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setVisible(new Set(charts.map((_, i) => i)));

      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        setVisible((prev) => {
          const next = new Set(prev);

          entries.forEach((entry) => {
            const idxStr = (entry.target as HTMLElement).getAttribute('data-chart-index');

            if (!idxStr) return;

            const idx = parseInt(idxStr, 10);

            if (!isNaN(idx) && entry.isIntersecting) next.add(idx);
          });

          return next;
        });
      },
      { rootMargin: '200px', threshold: 0.01 },
    );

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
        <div
          key={index}
          className={`${styles.chartRow} ${index === charts.length - 1 ? styles.chartRowLast : ''}`}
        >
          <div
            className={styles.chartCell}
            ref={(el) => {
              refs.current[index] = el;
            }}
          >
            {visible.has(index) ? (
              <MiniChart
                data={item.chartData}
                dates={dates}
                metricName={item.metricName}
                color={item.color}
                type={item.chartType}
                valueType={item.valueType}
                width={chartDimensions.width}
                height={chartDimensions.height}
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

const formatActionLog = (
  actionLog: { date: string | Date; actionLog: string[] }[] = [],
  datesData: DateData[],
) =>
  actionLog.concat(
    Array(Math.max(0, datesData.length - (actionLog?.length || 0))).fill({
      date: '',
      actionLog: [],
    }),
  );

const ProductMetricsTableComponent: React.FC<ProductMetricsTableProps> = ({
  checkboxStates,
  warningsOpen,
  onWarningsToggle,
  clicksData,
  dayPlanData,
  monthPlanData,
  factMonthData,
  monthlyForecastData,
  datesData,
  weekSummaryData,
  chartDates,
  productData,
  chartFor30days,
  week1Data,
  week2Data,
  week3Data,
  dynamicsData,
  warnings,
  tasks,
  nmId,
  actionLog,
  currentFiltersData,
  onTagsChange,
}) => {
  const { containerRef } = useTableCellSelection({
    cellSelector: 'div:has(> [data-cell-value])',
    selectedClass: styles.selectedCell,
  });
  const isActionPlanEnabled = useFeatureFlag('FEAT_RNP_ACTION_PLAN');
  const isActionLogEnabled = useFeatureFlag('FEAT_RNP_ACTION_LOG');
  const isWeeklySummaryEnabled = useFeatureFlag('FEAT_RNP_WEEKLY_SUMMARY');

  return (
    <div ref={containerRef} className={styles.container}>
      <div className={styles.scrollContainer}>
        <div className={styles.flexContainer}>
          <div
            className={clsx(
              styles.stickyColumn,
              checkboxStates.showActualDataCharts && styles.withCharts,
            )}
          >
            <div className={styles.stickyColumnContent}>
              <div className={styles.stickyColumnInner}>
                <ProductCard
                  // TODO: fix fallbacks
                  sid={productData?.sid || '123456789'}
                  productId={productData?.productId || '123456789'}
                  avgPrice={productData?.avgPrice ?? 0}
                  avgPriceWithSpp={productData?.avgPriceWithSpp ?? 0}
                  imageSrc={productData?.imageSrc || ''}
                  warningsCount={warnings?.length || 0}
                  onWarningsToggle={onWarningsToggle}
                  warningsOpen={warningsOpen}
                  organicPercent={productData?.organicPercent ?? 0}
                  title={productData?.title || 'Заголовок'}
                  article={productData?.article || 'Артикул'}
                  tags={productData?.tags || [{ id: -1, name: 'Тег' }]}
                  onTagsChange={onTagsChange}
                />

                <ChartSection chartsData={clicksData} checkboxStates={checkboxStates} isProduct />

                <div className={styles.metricsSection}>
                  {dayPlanData.map((item, index) => {
                    const activeFilterValue = item.linkButtonTitle
                      ? getActiveFilterValue(
                          item.title,
                          item.linkButtonTitle,
                          currentFiltersData ?? {},
                        )
                      : undefined;

                    return (
                      <MetricRow
                        key={item.title}
                        title={item.title}
                        labels={item.labels}
                        values={item.values}
                        hasBorder={index !== dayPlanData.length - 1}
                        linkButtonTitle={item.linkButtonTitle}
                        activeFilterValue={activeFilterValue}
                        isProduct
                      />
                    );
                  })}
                </div>
              </div>
              {warningsOpen && (
                <div className={styles.warningsSectionWrapper}>
                  <WarningsSection warnings={warnings} />
                </div>
              )}
            </div>
          </div>
          <div className={styles.scrollableColumns}>
            <div className={styles.scrollableWrapper}>
              <div className={styles.scrollableColumn}>
                <div>
                  <div className={clsx(styles.planMonthColumn, styles.metricsColumn)}>
                    {monthPlanData.map((item, index) => (
                      <div
                        key={index}
                        className={`${styles.metricRow} ${index === monthPlanData.length - 1 ? styles.metricRowLast : ''}`}
                      >
                        <div className={styles.metricCell}>
                          <div className={styles.metricCellTop}>
                            <div className={styles.metricValue} data-cell-value>
                              {item.values[0]}
                            </div>
                          </div>
                          <div className={styles.metricCellBottom}>
                            <div className={styles.metricValue} data-cell-value>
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
                    {factMonthData.map((item, index) => (
                      <div
                        key={index}
                        className={`${styles.metricRow} ${index === factMonthData.length - 1 ? styles.metricRowLast : ''}`}
                      >
                        <div className={styles.metricCell}>
                          <div className={styles.metricCellTop}>
                            <div className={styles.metricValue} data-cell-value>
                              {item.values[0]}
                            </div>
                          </div>
                          <div className={styles.metricCellBottom}>
                            <div className={styles.metricValue} data-cell-value>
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
                    <LazyCharts charts={chartFor30days} dates={chartDates} />
                  </div>
                </div>
                <div>
                  <div className={styles.metricsColumn}>
                    {week3Data.map((item, index) => (
                      <div
                        key={index}
                        className={`${styles.metricRow} ${index === week3Data.length - 1 ? styles.metricRowLast : ''}`}
                      >
                        <div className={styles.metricCell}>
                          <div className={styles.metricCellTop}>
                            <div className={styles.metricValue} data-cell-value>
                              {item.values[0]}
                            </div>
                          </div>
                          <div className={styles.metricCellBottom}>
                            <div className={styles.metricValue} data-cell-value>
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
                    {week2Data.map((item, index) => (
                      <div
                        key={index}
                        className={`${styles.metricRow} ${index === week2Data.length - 1 ? styles.metricRowLast : ''}`}
                      >
                        <div className={styles.metricCell}>
                          <div className={styles.metricCellTop}>
                            <div className={styles.metricValue} data-cell-value>
                              {item.values[0]}
                            </div>
                          </div>
                          <div className={styles.metricCellBottom}>
                            <div className={styles.metricValue} data-cell-value>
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
                    {week1Data.map((item, index) => (
                      <div
                        key={index}
                        className={`${styles.metricRow} ${index === week1Data.length - 1 ? styles.metricRowLast : ''}`}
                      >
                        <div className={styles.metricCell}>
                          <div className={styles.metricCellTop}>
                            <div className={styles.metricValue} data-cell-value>
                              {item.values[0]}
                            </div>
                          </div>
                          <div className={styles.metricCellBottom}>
                            <div className={styles.metricValue} data-cell-value>
                              {item.values[1]}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div
                    className={clsx(
                      styles.dynamicWeekColumn,
                      styles.lastColumn,
                      styles.lastColumnWithBorder,
                    )}
                  >
                    {dynamicsData.map((item, index) => (
                      <div
                        key={index}
                        className={`${styles.metricRow} ${index === dynamicsData.length - 1 ? styles.metricRowLast : ''}`}
                      >
                        <div className={styles.metricCell}>
                          <div className={styles.metricCellTop}>
                            <div
                              className={styles.metricValue}
                              style={{ color: item.colors[0] }}
                              data-cell-value
                            >
                              {item.values[0]}
                            </div>
                          </div>
                          <div className={styles.metricCellBottom}>
                            <div
                              className={styles.metricValue}
                              style={{ color: item.colors[1] }}
                              data-cell-value
                            >
                              {item.values[1]}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className={styles.daysSection}>
                  <div className={styles.daysSpacer}></div>
                  {datesData.map((dateItem, dateIndex) => {
                    const isLastColumn = dateIndex === datesData.length - 1;
                    const isLastInWeek = isWeeklySummaryEnabled && (dateIndex + 1) % 7 === 0;
                    const numRows = dateItem.values.length;
                    const weekIdx = Math.floor(dateIndex / 7);
                    const weekSummary = weekSummaryData[weekIdx];
                    const weekCols: [string, [string, string][], [string, string][]?][] = [
                      ['plan', weekSummary?.plan ?? [], undefined],
                      ['forecast', weekSummary?.forecast ?? [], undefined],
                      ['percent', weekSummary?.percent ?? [], weekSummary?.percentColors ?? []],
                    ];

                    return (
                      <React.Fragment key={dateIndex}>
                        <div
                          className={clsx(
                            styles.dateColumn,
                            isLastInWeek && styles.dateColumnWeekEnd,
                            isLastColumn && !isLastInWeek && styles.dateColumnLast,
                          )}
                        >
                          {dateItem.values.map((valuePair, index) => {
                            const isLastRow = index === dateItem.values.length - 1;
                            const colorPair = dateItem.colors?.[index];

                            return (
                              <div
                                key={index}
                                className={clsx(styles.dateRow, isLastRow && styles.dateRowLast)}
                              >
                                <div className={styles.dateCell}>
                                  <div className={styles.dateCellTop}>
                                    <div
                                      className={styles.dateValue}
                                      style={{ backgroundColor: colorPair?.[0] || undefined }}
                                      data-cell-value
                                    >
                                      {valuePair[0]}
                                    </div>
                                  </div>
                                  <div className={styles.dateCellBottom}>
                                    <div
                                      className={styles.dateValue}
                                      style={{ backgroundColor: colorPair?.[1] || undefined }}
                                      data-cell-value
                                    >
                                      {valuePair[1]}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {isLastInWeek &&
                          weekCols.map(([_key, colValues, colors], colIdx) => {
                            const isPercentCol = colIdx === 2;

                            return (
                              <div
                                key={`ws-${dateIndex}-${colIdx}`}
                                className={clsx(
                                  isPercentCol
                                    ? styles.weekSummaryPercentColumn
                                    : styles.weekSummaryColumn,
                                  colIdx === weekCols.length - 1 && styles.weekSummaryColumnLast,
                                )}
                              >
                                {Array.from({ length: numRows }, (_, rowIdx) => {
                                  const [top, bot] = colValues[rowIdx] ?? ['', ''];
                                  const topColor = colors?.[rowIdx]?.[0];
                                  const botColor = colors?.[rowIdx]?.[1];

                                  return (
                                    <div
                                      key={rowIdx}
                                      className={clsx(
                                        styles.dateRow,
                                        rowIdx === numRows - 1 && styles.dateRowLast,
                                      )}
                                    >
                                      <div className={styles.dateCell}>
                                        <div className={styles.weekSummaryCellTop}>
                                          <div
                                            className={styles.dateValue}
                                            style={topColor ? { color: topColor } : undefined}
                                            data-cell-value
                                          >
                                            {top || '—'}
                                          </div>
                                        </div>
                                        <div className={styles.weekSummaryCellBottom}>
                                          <div
                                            className={styles.dateValue}
                                            style={botColor ? { color: botColor } : undefined}
                                            data-cell-value
                                          >
                                            {bot || '—'}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
              {warningsOpen && (
                <div className={styles.sectionsContainer}>
                  {/* TODO(feat.rnp.action-plan, MR !386): после раскатки флага оставить только <TasksSection />, удалить TasksSectionLegacy. */}
                  {isActionPlanEnabled ? (
                    <TasksSection tasks={tasks} nmId={nmId} />
                  ) : (
                    <TasksSectionLegacy tasks={tasks} />
                  )}
                  <div className={styles.daysSpacer}></div>
                  {/* TODO(feat.rnp.action-log, MR !386): после раскатки флага оставить только <ActionsSection />, удалить ActionsSectionLegacy. */}
                  {isActionLogEnabled ? (
                    <ActionsSection actionLog={formatActionLog(actionLog, datesData)} nmId={nmId} />
                  ) : (
                    <ActionsSectionLegacy actionLog={formatActionLog(actionLog, datesData)} />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProductMetricsTable = React.memo(
  ProductMetricsTableComponent,
  (prevProps, nextProps) => {
    if (prevProps.warningsOpen !== nextProps.warningsOpen) return false;

    if (prevProps.productData !== nextProps.productData) return false;

    if (prevProps.onWarningsToggle !== nextProps.onWarningsToggle) return false;

    if (
      prevProps.checkboxStates.showActualDataCharts !==
      nextProps.checkboxStates.showActualDataCharts
    )
      return false;

    if (prevProps.dayPlanData !== nextProps.dayPlanData) return false;

    if (prevProps.clicksData !== nextProps.clicksData) return false;

    if (prevProps.monthlyForecastData !== nextProps.monthlyForecastData) return false;

    if (prevProps.datesData !== nextProps.datesData) return false;

    if (prevProps.chartDates !== nextProps.chartDates) return false;

    if (prevProps.chartFor30days !== nextProps.chartFor30days) return false;

    return true;
  },
);
ProductMetricsTable.displayName = 'ProductMetricsTable';
