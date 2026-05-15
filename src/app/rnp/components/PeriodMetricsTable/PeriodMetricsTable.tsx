import React, { useEffect, useState } from 'react';
import { FilterPanel } from '@/app/rnp/components';
import { MetricRow } from '@/app/rnp/components';
import { ChartSection } from '@/app/rnp/components';
import { ForecastBlock } from '@/app/rnp/components';
import { MiniChart } from '@/shared/ui/chart';
import { getWbRnpCommon, WbRnpFilterType } from '@/api/api';
import { useRnpFiltersStore } from '@/app/rnp/model/rnpFiltersStore';
import styles from './PeriodMetricsTable.module.scss';
import {
  MetricData,
  ChartData,
  DualChartData,
  MonthlyForecastData,
  DynamicsData,
  DateData,
  WeekSummaryData,
  ChartApiResponse,
  PeriodMetricsTableProps,
  MonthData,
  BuyoutType,
  DrrType,
} from '../../types';
import { getActiveFilterValue } from '../ProductMetricsTable/ProductMetricsTable';
import {
  mockChartFor30days,
  mockClicksData,
  mockMetricsData,
  mockMonthlyForecastData,
  mockMonthPlanData,
} from '@/app/rnp/mocks/mocks';
import { buildPeriodData, fillDatesDataToEndOfMonth } from './transform';
import { useTableCellSelection } from '@/hooks/useTableCellSelection';
import useChartAdaptiveResize from '@/hooks/useChartAdaptiveResize';
import clsx from 'clsx';
import { DEFAULT_FILTERS } from '@/app/rnp/consts/consts';
import { useFeatureFlag } from '@/features/feature-flags';

export const PeriodMetricsTable: React.FC<PeriodMetricsTableProps> = ({
  workspaceId,
  onDatesDataChange,
}) => {
  const currentFiltersData = useRnpFiltersStore((s) => s.currentFiltersData);
  const sid = useRnpFiltersStore((s) => s.sid);
  const checkboxStates = useRnpFiltersStore((s) => s.checkboxStates);
  const setFiltersDataPartial = useRnpFiltersStore((s) => s.setFiltersDataPartial);

  const [chartsData, setChartsData] = useState<ChartData[]>(mockClicksData);
  const [dayPlanData, setDayPlanData] = useState<MetricData[]>(mockMetricsData);
  const [monthPlanData, setMonthPlanData] = useState<MonthData[]>(mockMonthPlanData);
  const [monthlyForecastData, setMonthlyForecastData] =
    useState<MonthlyForecastData[]>(mockMonthlyForecastData);
  const [factMonthData, setFactMonthData] = useState<MonthData[]>(mockMonthPlanData);
  const [chartFor30days, setChartFor30days] = useState<DualChartData[]>(mockChartFor30days);
  const [chartDates30, setChartDates30] = useState<string[] | undefined>(undefined);
  const [week1Data, setWeek1Data] = useState<MetricData[]>(mockMetricsData);
  const [week2Data, setWeek2Data] = useState<MetricData[]>(mockMetricsData);
  const [week3Data, setWeek3Data] = useState<MetricData[]>(mockMetricsData);
  const [dynamicsData, setDynamicsData] = useState<DynamicsData[]>(
    mockMonthlyForecastData.map((f) => ({ values: f.values, colors: f.colors })),
  );
  const [datesData, setDatesData] = useState<DateData[]>(fillDatesDataToEndOfMonth());
  const [weekSummaryData, setWeekSummaryData] = useState<WeekSummaryData[]>([]);
  const isWeeklySummaryEnabled = useFeatureFlag('FEAT_RNP_WEEKLY_SUMMARY');
  const chartDimensions = useChartAdaptiveResize();

  const { containerRef } = useTableCellSelection({
    cellSelector: 'div:has(> [data-cell-value])',
    selectedClass: styles.selectedCell,
  });

  const handleInlineFilterChange = (filter: Partial<WbRnpFilterType>) => {
    setFiltersDataPartial(filter);
  };

  useEffect(() => {
    const fetchCommonData = async () => {
      if (!workspaceId || !currentFiltersData) return;

      try {
        const response = await getWbRnpCommon<ChartApiResponse>(
          { workspaceId, sid },
          {
            ...DEFAULT_FILTERS,
            ...currentFiltersData,
          },
        );
        const built = buildPeriodData(response);

        setChartsData(built.chartsData);
        setDayPlanData(built.dayPlanData);
        setMonthPlanData(built.monthPlanData);
        setMonthlyForecastData(built.monthlyForecastData);
        setFactMonthData(built.factMonthData);
        setChartFor30days(built.charts30);
        setWeek1Data(built.week1Data);
        setWeek2Data(built.week2Data);
        setWeek3Data(built.week3Data);
        setDynamicsData(built.dynamicsData);

        if (built.dates30) setChartDates30(built.dates30);

        setDatesData(built.datesData);
        setWeekSummaryData(built.weekSummaryData);
        onDatesDataChange?.(built.datesData);
      } catch (error) {
        console.error('Error fetching common RNP data:', error);
      }
    };

    fetchCommonData();
  }, [workspaceId, currentFiltersData, onDatesDataChange]);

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
                <FilterPanel />
                <ChartSection chartsData={chartsData} checkboxStates={checkboxStates} />
                <div className={styles.metricsSection}>
                  {dayPlanData.map((item, index) => {
                    const filterKey = (
                      item.title.toLowerCase().includes('дрр')
                        ? 'drrType'
                        : item.title.toLowerCase().includes('выкуп')
                          ? 'buyoutType'
                          : undefined
                    ) as 'buyoutType' | 'drrType' | undefined;
                    const filterValues: [BuyoutType | DrrType, BuyoutType | DrrType] | undefined =
                      item.title.toLowerCase().includes('дрр')
                        ? [DrrType.ORDERS, DrrType.BUYOUTS]
                        : item.title.toLowerCase().includes('выкуп')
                          ? [BuyoutType.FACT, BuyoutType.EXPECTED]
                          : undefined;
                    const activeFilterValue =
                      currentFiltersData && item.linkButtonTitle
                        ? getActiveFilterValue(item.title, item.linkButtonTitle, currentFiltersData)
                        : undefined;

                    return (
                      <MetricRow
                        key={index}
                        title={item.title}
                        labels={item.labels}
                        values={item.values}
                        hasBorder={index !== dayPlanData.length - 1}
                        linkButtonTitle={item.linkButtonTitle}
                        filterKey={filterKey}
                        filterValues={filterValues}
                        activeFilterValue={activeFilterValue}
                        onFilterChange={handleInlineFilterChange}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          <div className={styles.scrollableColumns}>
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
                {chartFor30days.map((item, index) => (
                  <div
                    key={index}
                    className={`${styles.chartRow} ${index === chartFor30days.length - 1 ? styles.chartRowLast : ''}`}
                  >
                    <div className={styles.chartCell}>
                      <MiniChart
                        data={item.chartData}
                        dates={chartDates30}
                        metricName={item.metricName}
                        color={item.color}
                        type={item.chartType}
                        valueType={item.valueType}
                        width={chartDimensions.width}
                        height={chartDimensions.height}
                      />
                    </div>
                  </div>
                ))}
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
            <div>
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
          </div>
        </div>
      </div>
    </div>
  );
};
