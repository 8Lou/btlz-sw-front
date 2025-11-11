import React from 'react';
import { MiniChart } from '@/shared/ui/chart';
import { CheckboxStates, ChartData } from '../../types';
import styles from './ChartSection.module.scss';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

interface ChartSectionProps {
  chartsData: ChartData[];
  checkboxStates: CheckboxStates;
}

export const ChartSection: React.FC<ChartSectionProps> = ({ chartsData, checkboxStates }) => {
  const containerStyle = {
    width: checkboxStates.showActualDataCharts ? '460px' : '212px',
  } as React.CSSProperties;

  return (
    <div className={styles.container} style={containerStyle}>
      {chartsData.map((item, index) => {
        const rowHasSecond = Boolean(item.labels[1]);
        const valueHasSecond = Boolean(item.values[1]);
        return (
          <div
            key={index}
            className={`${styles.row} ${index !== chartsData.length - 1 ? styles.rowBorderBottom : ''}`}
          >
            {checkboxStates.showActualDataCharts && (
              <>
                <div className={styles.titleCell}>
                  <div className={styles.titleText}>
                    {item.title}
                    <InfoTooltip text="Доп. информация" position="top">
                      <span className="infoItem">ⓘ</span>
                    </InfoTooltip>
                  </div>
                </div>
                <div className={styles.chartCell}>
                  <MiniChart
                    data={item.chartData}
                    dates={item.dates}
                    metricName={item.metricName}
                    color={item.color}
                    type={item.chartType}
                  />
                </div>
              </>
            )}
            <div className={styles.labelsColumn}>
              <div
                className={`${styles.labelCell} ${rowHasSecond ? styles.borderBottomLight : ''}`}
                style={{ height: rowHasSecond ? 29.5 : 59 }}
              >
                <div className={styles.labelText}>
                  {item.labels[0]}
                  {item.labels[0] && !item.tooltipDisable && (
                    <InfoTooltip text="Доп. информация" position="top">
                      <span className="infoItem">ⓘ</span>
                    </InfoTooltip>
                  )}
                </div>
              </div>
              {rowHasSecond && (
                <div className={styles.labelCell} style={{ height: 29.5 }}>
                  <div className={styles.labelText}>
                    {item.labels[1]}
                    {item.labels[1] && !item.tooltipDisable && (
                      <InfoTooltip text="Доп. информация" position="top">
                        <span className="infoItem">ⓘ</span>
                      </InfoTooltip>
                    )}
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
