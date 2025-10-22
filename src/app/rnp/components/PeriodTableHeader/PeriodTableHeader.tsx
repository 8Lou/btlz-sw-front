import React, { forwardRef } from 'react';
import InfoTooltip from "@/shared/ui/tooltip/InfoTooltip";
import styles from './PeriodTableHeader.module.scss';
import { CheckboxStates, DateData } from '../../types';

interface PeriodTableHeaderProps {
    checkboxStates: CheckboxStates;
    mockDatesData: DateData[];
    scrollRef: (el: HTMLDivElement | null) => void;
    onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
}

export const PeriodTableHeader = forwardRef<HTMLDivElement, PeriodTableHeaderProps>(({
    checkboxStates,
    mockDatesData,
    scrollRef,
    onScroll
}, ref) => {
    return (
        <div ref={ref} className={styles.container}>
            <div
                ref={scrollRef}
                onScroll={onScroll}
                className={styles.scrollContainer}
            >
                <div className={styles.flexContainer}>
                    <div className={styles.stickyColumn}>
                        <div className={styles.stickyColumnContent}>
                            <div 
                                className={`${styles.headerRow} ${checkboxStates.showActualDataCharts ? styles.headerRowWithCharts : styles.headerRowWithoutCharts}`}
                            >
                                <div className={styles.headerTitle}>
                                    Показатели актуальные
                                </div>
                                <div className={styles.planDayHeader}>
                                    План день
                                    <InfoTooltip text="Доп. информация" position="bottom"/>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className={styles.scrollableColumns}>
                        <div className={`${styles.columnHeader} ${styles.planMonthColumn}`}>
                            План месяц
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className={`${styles.columnHeader} ${styles.forecastColumn}`}>
                            Прогноз мес.
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className={`${styles.columnHeader} ${styles.factMonthColumn}`}>
                            Факт месяц
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                            <div className={`${styles.columnHeader} ${styles.chartColumn}`}>
                                График 30 дней
                                <InfoTooltip text="Доп. информация" position="bottom"/>
                            </div>
                        <div className={styles.spacer}/>
                        <div className={`${styles.columnHeader} ${styles.threeWeekColumn}`}>
                            3 Нед
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className={`${styles.columnHeader} ${styles.oneWeekColumn}`}>
                            2 Нед
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className={`${styles.columnHeader} ${styles.oneWeekColumn}`}>
                            1 Нед
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        <div className={`${styles.columnHeader} ${styles.dynamicWeekColumn}`}>
                            Дин. Нед.
                            <InfoTooltip text="Доп. информация" position="bottom"/>
                        </div>
                        {checkboxStates.showByDays && (
                            <>
                                <div className={styles.daysSpacer}/>
                                {mockDatesData.map((dateItem, dateIndex) => (
                                    <div
                                        key={dateIndex}
                                        className={`${styles.dateColumn} ${dateIndex !== mockDatesData.length - 1 ? styles.dateColumnWithBorder : ''}`}
                                        style={{ backgroundColor: dateItem.headerBg }}
                                    >
                                        {dateItem.date}
                                        <InfoTooltip text="Доп. информация" position="bottom"/>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
});

PeriodTableHeader.displayName = 'PeriodTableHeader';
