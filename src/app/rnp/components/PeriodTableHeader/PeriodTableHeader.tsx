import React, { forwardRef } from 'react';
import styles from './PeriodTableHeader.module.scss';
import { CheckboxStates, DateData } from '../../types';
import QuestionIcon from '../../../../../public/images/icons/QuestionIcon';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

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
                      <InfoTooltip text="Доп. информация" position="top">
                        <QuestionIcon color="#CCCED2" className="cursorPointer" />
                      </InfoTooltip>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.scrollableColumns}>
              <div className={`${styles.columnHeader} ${styles.planMonthColumn}`}>
                План месяц
                <InfoTooltip text="Доп. информация" position="top">
                  <QuestionIcon color="#CCCED2" className="cursorPointer" />
                </InfoTooltip>
              </div>
              <div className={`${styles.columnHeader} ${styles.forecastColumn}`}>
                Прогноз мес.
                <InfoTooltip text="Доп. информация" position="top">
                  <QuestionIcon color="#CCCED2" className="cursorPointer" />
                </InfoTooltip>
              </div>
              <div className={`${styles.columnHeader} ${styles.factMonthColumn}`}>
                Факт месяц
                <InfoTooltip text="Доп. информация" position="top">
                  <QuestionIcon color="#CCCED2" className="cursorPointer" />
                </InfoTooltip>
              </div>
              <div className={`${styles.columnHeader} ${styles.chartColumn}`}>
                График 30 дней
                <InfoTooltip text="Доп. информация" position="top">
                  <QuestionIcon color="#CCCED2" className="cursorPointer" />
                </InfoTooltip>
              </div>
              <div className={styles.spacer} />
              <div className={`${styles.columnHeader} ${styles.threeWeekColumn}`}>
                3 Нед
                <InfoTooltip text="Доп. информация" position="top">
                  <QuestionIcon color="#CCCED2" className="cursorPointer" />
                </InfoTooltip>
              </div>
              <div className={`${styles.columnHeader} ${styles.oneWeekColumn}`}>
                2 Нед
                <InfoTooltip text="Доп. информация" position="top">
                  <QuestionIcon color="#CCCED2" className="cursorPointer" />
                </InfoTooltip>
              </div>
              <div className={`${styles.columnHeader} ${styles.oneWeekColumn}`}>
                1 Нед
                <InfoTooltip text="Доп. информация" position="top">
                  <QuestionIcon color="#CCCED2" className="cursorPointer" />
                </InfoTooltip>
              </div>
              <div className={`${styles.columnHeader} ${styles.dynamicWeekColumn}`}>
                Дин. Нед.
                <InfoTooltip text="Доп. информация" position="top">
                  <QuestionIcon color="#CCCED2" className="cursorPointer" />
                </InfoTooltip>
              </div>
              <>
                <div className={styles.daysSpacer} />
                {datesData.map((dateItem, dateIndex) => (
                  <div
                    key={dateIndex}
                    className={`${styles.dateColumn} ${dateIndex !== datesData.length - 1 ? styles.dateColumnWithBorder : ''}`}
                    style={{ backgroundColor: dateItem.headerBg }}
                  >
                    {dateItem.date}
                  </div>
                ))}
              </>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

PeriodTableHeader.displayName = 'PeriodTableHeader';
