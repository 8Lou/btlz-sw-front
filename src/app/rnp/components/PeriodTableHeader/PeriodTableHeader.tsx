import React, { forwardRef } from 'react';
import styles from './PeriodTableHeader.module.scss';
import { CheckboxStates, DateData } from '../../types';
import clsx from 'clsx';

interface PeriodTableHeaderProps {
  checkboxStates: CheckboxStates;
  datesData: DateData[];
  scrollRef: (el: HTMLDivElement | null) => void;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  onCheckboxChange: (key: keyof CheckboxStates) => (checked: boolean) => void;
}

export const PeriodTableHeader = forwardRef<HTMLDivElement, PeriodTableHeaderProps>(
  ({ checkboxStates, datesData, scrollRef, onScroll}, ref) => {
    return (
      <div ref={ref} className={styles.container}>
        <div ref={scrollRef} onScroll={onScroll} className={styles.scrollContainer}>
          <div className={styles.flexContainer}>
            <div className={styles.stickyColumn}>
              <div className={styles.stickyColumnContent}>
                <div
                  className={`${styles.headerRow} ${checkboxStates.showActualDataCharts ? styles.headerRowWithCharts : styles.headerRowWithoutCharts}`}
                >
                  <div className={styles.headerTitle}>Показатели актуальные</div>
                  <div className={styles.headerSettings}>
                    <div className={styles.planDayHeader}>
                      План день
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.scrollableColumns}>
              <div className={`${styles.columnHeader} ${styles.planMonthColumn}`}>
                План месяц
              </div>
              <div className={`${styles.columnHeader} ${styles.forecastColumn}`}>
                Прогноз мес.
              </div>
              <div className={`${styles.columnHeader} ${styles.factMonthColumn}`}>
                Факт месяц
              </div>
              <div className={`${styles.columnHeader} ${styles.chartColumn}`}>
                График 30 дней
              </div>
              <div className={styles.spacer} />
              <div className={`${styles.columnHeader} ${styles.threeWeekColumn}`}>
                3 Недели
              </div>
              <div className={`${styles.columnHeader} ${styles.oneWeekColumn}`}>
                2 Недели
              </div>
              <div className={`${styles.columnHeader} ${styles.oneWeekColumn}`}>
                1 Неделя
              </div>
              <div className={`${styles.columnHeader} ${styles.dynamicWeekColumn}`}>
                Динамика Недели
              </div>
              <>
                <div className={styles.daysSpacer} />
                {datesData.map((dateItem, dateIndex) => {
                  const isLast = dateIndex !== datesData.length - 1
                  return (
                    <div
                      key={dateIndex}
                      className={clsx(styles.dateColumn, isLast && styles.dateColumnWithBorder)}
                      style={{ backgroundColor: dateItem.headerBg }}
                    >
                      {dateItem.date}
                    </div>
                )})}
              </>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

PeriodTableHeader.displayName = 'PeriodTableHeader';
