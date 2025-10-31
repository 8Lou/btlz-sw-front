import React from 'react';
import { MiniChart } from "@/shared/ui/chart";
import { CheckboxStates, ChartData } from '../../types';
import styles from './ChartSection.module.scss';
import BlackTooltip from "@/shared/ui/black-tooltip/BlackTooltip";

interface ChartSectionProps {
    chartsData: ChartData[];
    checkboxStates: CheckboxStates;
}

export const ChartSection: React.FC<ChartSectionProps> = ({ chartsData, checkboxStates }) => {
    const containerStyle = {
        width: checkboxStates.showActualDataCharts ? '460px' : '212px'
    } as React.CSSProperties;

    return (
        <div className={styles.container} style={containerStyle}>
            {chartsData.map((mock, index) => {
                const rowHasSecond = Boolean(mock.labels[1]);
                const valueHasSecond = Boolean(mock.values[1]);
                return (
                    <div
                        key={index}
                        className={`${styles.row} ${index !== chartsData.length - 1 ? styles.rowBorderBottom : ''}`}
                    >
                        {checkboxStates.showActualDataCharts && (
                            <>
                                <div className={styles.titleCell}>
                                    <div className={styles.titleText}>
                                        {mock.title}
                                        <BlackTooltip tooltipText="Доп. информация" top={-10} left={20}>
                                            <span className="infoItem">ⓘ</span>
                                        </BlackTooltip>
                                    </div>
                                </div>
                                <div className={styles.chartCell}>
                                    <MiniChart
                                        data={mock.chartData}
                                        dates={mock.dates}
                                        metricName={mock.metricName}
                                        color={mock.color}
                                        type={mock.chartType}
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
                                    {mock.labels[0]}
                                    {mock.labels[0] && (
                                        <BlackTooltip tooltipText="Доп. информация" top={-10} left={20}>
                                            <span className="infoItem">ⓘ</span>
                                        </BlackTooltip>
                                    )}
                                </div>
                            </div>
                            {rowHasSecond && (
                                <div className={styles.labelCell} style={{ height: 29.5 }}>
                                    <div className={styles.labelText}>
                                        {mock.labels[1]}
                                        {mock.labels[1] && (
                                            <BlackTooltip tooltipText="Доп. информация" top={-10} left={20}>
                                                <span className="infoItem">ⓘ</span>
                                            </BlackTooltip>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className={styles.valueColumn}>
                            <div
                                className={`${styles.valueCell} ${rowHasSecond ? styles.borderBottomLight : ''}`}
                                style={{ height: valueHasSecond ? 29.5 : 59, backgroundColor: mock.valueColors?.[0] || '' }}
                            >
                                <div className={styles.valueText}>{mock.values[0]}</div>
                            </div>
                            {valueHasSecond && (
                                <div
                                    className={styles.valueCell}
                                    style={{ height: 29.5, backgroundColor: mock.valueColors?.[1] || '' }}
                                >
                                    <div className={styles.valueText}>{mock.values[1]}</div>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};


