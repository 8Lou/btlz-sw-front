import React from 'react';
import styles from './PeriodTableHeader.module.scss';
import { CheckboxStates, DateData } from '../../types';
import clsx from 'clsx';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

interface PeriodTableHeaderProps {
  checkboxStates: CheckboxStates;
  datesData: DateData[];
  onCheckboxChange?: (key: keyof CheckboxStates) => (checked: boolean) => void;
}

const SquarePlusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="16" height="16" rx="2" fill="none" stroke="#762ADA" strokeWidth="2"/>
    <path d="M9 5V13M5 9H13" stroke="#762ADA" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const SquareMinusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="16" height="16" rx="2" fill="none" stroke="#762ADA" strokeWidth="2"/>
    <path d="M5 9H13" stroke="#762ADA" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const HEADER_LIST = [
  {
    title: 'План месяц',
    tooltip: 'Рассчитывается в инструменте "План месяц"',
    style: styles.planMonthColumn,
  },
  {
    title: 'Прогноз мес.',
    tooltip: 'Прогнозные значения выполнения поставленного плана к концу выбранного месяца на основе отработанных дней за выбранный месяц',
    style: styles.forecastColumn,
  },
  {
    title: 'Факт месяц',
    tooltip: 'Фактические данные за выбранный месяц по заказам, выкупам и расходам на рекламу',
    style: styles.factMonthColumn,
  },
  {
    title: 'График 30 дней',
    tooltip: 'Данные в графическом виде за предыдущие 30 дней от крайнего дня выбранного месяца',
    style: styles.chartColumn,
  },
  {
    title: '3 Недели',
    tooltip: 'Сумма показателей за период 7 дней, который начался 3 недели назад от вчера',
    style: styles.weekColumn,
  },
  {
    title: '2 Недели',
    tooltip: 'Сумма показателей за период 7 дней, который начался 2 недели назад от вчера',
    style: styles.weekColumn,
  },
  {
    title: '1 Неделя',
    tooltip: 'Сумма показателей за период 7 дней, который начался 1 неделю назад от вчера',
    style: styles.weekColumn,
  },
  {
    title: 'Динамика Недели',
    tooltip: 'Динамика показателей от предыдущей недели к пред предыдущей неделе',
    style: styles.dynamicWeekColumn,
  },
]

export const PeriodTableHeader: React.FC<PeriodTableHeaderProps> = ({
  checkboxStates,
  datesData,
  onCheckboxChange,
}) => {
  return (
    <div className={styles.container}>
      <div className={styles.scrollContainer}>
        <div className={styles.flexContainer}>
          <div className={clsx(styles.stickyColumn, checkboxStates.showActualDataCharts && styles.withCharts)}>
            <div className={styles.stickyColumnContent}>
              <div className={styles.headerRow}>
                {onCheckboxChange && (
                  <div className={styles.chartsToggleCell}>
                    <div
                      className={styles.chartsToggleContent}
                      onClick={() => {
                        const currentChecked = checkboxStates.showActualDataCharts;
                        onCheckboxChange('showActualDataCharts')(!currentChecked);
                      }}
                    >
                      <div className={styles.toggleIcon}>
                        {checkboxStates.showActualDataCharts ? (
                          <SquareMinusIcon />
                        ) : (
                          <SquarePlusIcon />
                        )}
                      </div>
                      <span className={styles.chartsToggleLabel}>Показать доп. графики</span>
                    </div>
                  </div>
                )}
                <div className={styles.headerTitle}>Показатели актуальные</div>
                <InfoTooltip
                  text='План на месяц, деленный на количество дней в месяце'
                  position='bottom'
                  delay={1000}
                  textWrap
                  className="max-w-[155px] text-center"
                >
                  <div className={styles.planDayHeader}>
                    План день
                  </div>
                </InfoTooltip>
              </div>
            </div>
          </div>
          <div className={styles.scrollableColumns}>
            {HEADER_LIST.map(({ title, tooltip, style }) => (
              <InfoTooltip
                key={title}
                text={tooltip}
                position='bottom'
                delay={1000}
                textWrap
                className="max-w-[155px] text-center"
              >
                <div className={clsx(styles.columnHeader, style)}>
                  {title}
                </div>
              </InfoTooltip>
            ))}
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
                )
              })}
            </>
          </div>
        </div>
      </div>
    </div>
  );
};
