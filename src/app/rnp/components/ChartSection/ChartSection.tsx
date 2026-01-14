import React from 'react';
import { MiniChart } from '@/shared/ui/chart';
import { CheckboxStates, ChartData } from '../../types';
import styles from './ChartSection.module.scss';
import clsx from 'clsx';

interface ChartSectionProps {
  chartsData: ChartData[];
  checkboxStates: CheckboxStates;
}

export const ChartSection: React.FC<ChartSectionProps> = ({ chartsData, checkboxStates }) => {
  const displayCharts = checkboxStates.showActualDataCharts
  return (
    <div className={clsx(styles.container, displayCharts && styles.withCharts)}>
      {chartsData.map((item, index) => {
        const rowHasSecond = Boolean(item.labels[1]);
        const valueHasSecond = Boolean(item.values[1]);
        const labelCellStyles = clsx(
          styles.labelCell,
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
                    width={148}
                    height={58}
                  />
                </div>
              </>
            )}
            <div className={styles.labelsColumn}>
              <div
                className={labelCellStyles}
                style={{ height: rowHasSecond ? 29.5 : 59 }}
              >
                <div className={styles.labelText}>
                  {item.labels[0]}
                </div>
              </div>
              {rowHasSecond && (
                <div className={styles.labelCell} style={{ height: 29.5 }}>
                  <div className={styles.labelText}>
                    {item.labels[1]}
                  </div>
                </div>
              )}
            </div>
            <div className={styles.valueColumn}>
              <div
                className={`${styles.valueCell} ${rowHasSecond ? styles.borderBottomLight : ''}`}
                style={{
                  height: valueHasSecond ? 29.5 : 59,
                  backgroundColor: item.valueColors?.[0] || '',
                }}
              >
                <div className={styles.valueText} data-cell-value>{item.values[0]}</div>
              </div>
              {valueHasSecond && (
                <div
                  className={styles.valueCell}
                  style={{ height: 29.5, backgroundColor: item.valueColors?.[1] || '' }}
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
