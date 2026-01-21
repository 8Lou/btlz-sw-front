import React from 'react';
import { MiniChart } from '@/shared/ui/chart';
import { CheckboxStates, ChartData } from '../../types';
import styles from './ChartSection.module.scss';
import clsx from 'clsx';
import useChartAdaptiveResize from '@/hooks/useChartAdaptiveResize';

interface ChartSectionProps {
  chartsData: ChartData[];
  checkboxStates: CheckboxStates;
}

export const ChartSection: React.FC<ChartSectionProps> = ({ chartsData, checkboxStates }) => {
  const displayCharts = checkboxStates.showActualDataCharts
  const chartDimensions = useChartAdaptiveResize();

  const formatLabel = (label: string): React.ReactNode => {
    const normalizedLabel = label.trim()
    if (/маржа/i.test(normalizedLabel)) {
      const [first, ...rest] = normalizedLabel.split(/\s+/)
      const restText = rest.join(' ')
      return restText ? (
        <>
          {first} <span className={styles.labelSubtext}>{restText}</span>
        </>
      ) : (
        first
      )
    }

    return normalizedLabel
  }

  return (
    <div className={clsx(styles.container, displayCharts && styles.withCharts)}>
      {chartsData.map((item, index) => {
        const rowHasSecond = Boolean(item.labels[1]);
        const valueHasSecond = Boolean(item.values[1]);
        const labelCellStyles = clsx(
          styles.labelCell,
          rowHasSecond && styles.halfCell,
          rowHasSecond && styles.borderBottomLight,
          (index === 0) && styles.firstLabelCell
        )
        return (
          <div
            key={index}
            className={`${styles.row} ${index !== chartsData.length - 1 ? styles.rowBorderBottom : ''}`}
          >
            {displayCharts && (
              <>
                <div className={styles.titleCell}>
                  <div className={styles.titleText}>
                    {item.title}
                  </div>
                </div>
                <div className={styles.chartCell}>
                  <MiniChart
                    data={item.chartData}
                    dates={item.dates}
                    metricName={item.metricName}
                    color={item.color}
                    type={item.chartType}
                    valueType={item.valueType}
                    width={chartDimensions.width}
                    height={chartDimensions.height}
                  />
                </div>
              </>
            )}
            <div className={styles.labelsColumn}>
              <div
                className={labelCellStyles}
              >
                <div className={styles.labelText}>
                  {formatLabel(item.labels[0])}
                </div>
              </div>
              {rowHasSecond && (
                <div className={clsx(styles.labelCell, styles.halfCell)}>
                  <div className={styles.labelText}>
                    {formatLabel(item.labels[1])}
                  </div>
                </div>
              )}
            </div>
            <div className={styles.valueColumn}>
              <div
                className={clsx(styles.valueCell, valueHasSecond && styles.halfCell, rowHasSecond && styles.borderBottomLight)}
                style={{
                  backgroundColor: item.valueColors?.[0] || '',
                }}
              >
                <div className={styles.valueText} data-cell-value>{item.values[0]}</div>
              </div>
              {valueHasSecond && (
                <div
                  className={clsx(styles.valueCell, styles.halfCell)}
                  style={{ backgroundColor: item.valueColors?.[1] || '' }}
                >
                  <div className={styles.valueText} data-cell-value>{item.values[1]}</div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
