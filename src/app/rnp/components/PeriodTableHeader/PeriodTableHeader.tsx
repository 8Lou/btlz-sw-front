import React from 'react';
import styles from './PeriodTableHeader.module.scss';
import { CheckboxStates, DateData } from '../../types';
import clsx from 'clsx';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import { SquarePlusIcon, SquareMinusIcon } from '@/icons';
import { useFeatureFlag } from '@/features/feature-flags';

interface PeriodTableHeaderProps {
  checkboxStates: CheckboxStates;
  datesData: DateData[];
  onCheckboxChange?: (key: keyof CheckboxStates) => (checked: boolean) => void;
}

const HEADER_LIST = [
  {
    title: 'План месяц',
    tooltip: 'Рассчитывается в инструменте "План месяц"',
    style: styles.planMonthColumn,
  },
  {
    title: 'Прогноз мес.',
    tooltip:
      'Прогнозные значения выполнения поставленного плана к концу выбранного месяца на основе отработанных дней за выбранный месяц',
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
];

export const PeriodTableHeader: React.FC<PeriodTableHeaderProps> = ({
  checkboxStates,
  datesData,
  onCheckboxChange,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);
  const isWeeklySummaryEnabled = useFeatureFlag('FEAT_RNP_WEEKLY_SUMMARY');

  return (
    <div className={styles.container}>
      <div className={styles.scrollContainer}>
        <div className={styles.flexContainer}>
          <div
            className={clsx(
              styles.stickyColumn,
              checkboxStates.showActualDataCharts && styles.withCharts,
            )}
          >
            <div className={styles.stickyColumnContent}>
              <div className={styles.headerRow}>
                {onCheckboxChange && (
                  <div className={styles.chartsToggleCell}>
                    <div
                      className={styles.chartsToggleContent}
                      onMouseEnter={() => setIsHovered(true)}
                      onMouseLeave={() => setIsHovered(false)}
                      onClick={() => {
                        const currentChecked = checkboxStates.showActualDataCharts;

                        onCheckboxChange('showActualDataCharts')(!currentChecked);
                      }}
                    >
                      <div className={styles.toggleIcon}>
                        {checkboxStates.showActualDataCharts ? (
                          <SquareMinusIcon
                            color={
                              isHovered ? 'var(--color-primary-600)' : 'var(--color-primary-500)'
                            }
                          />
                        ) : (
                          <SquarePlusIcon
                            color={
                              isHovered ? 'var(--color-primary-600)' : 'var(--color-primary-500)'
                            }
                          />
                        )}
                      </div>
                      <span className={styles.chartsToggleLabel}>Показать доп. графики</span>
                    </div>
                  </div>
                )}
                <div className={styles.headerTitle}>Показатели актуальные</div>
                <InfoTooltip
                  text="План на месяц, деленный на количество дней в месяце"
                  position="bottom"
                  delay={1000}
                  textWrap
                  className={styles.tooltip}
                >
                  <div className={clsx(styles.planDayHeader, 'has-tooltip-indicator')}>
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
                position="bottom"
                delay={1000}
                textWrap
                className={styles.tooltip}
              >
                <div className={clsx(styles.columnHeader, style, 'has-tooltip-indicator')}>
                  {title}
                </div>
              </InfoTooltip>
            ))}
            <>
              <div className={styles.daysSpacer} />
              {datesData.map((dateItem, dateIndex) => {
                const isLastDate = dateIndex === datesData.length - 1;
                const isLastInWeek = isWeeklySummaryEnabled && (dateIndex + 1) % 7 === 0;

                return (
                  <React.Fragment key={dateIndex}>
                    <div
                      className={clsx(
                        styles.dateColumn,
                        !isLastDate && !isLastInWeek && styles.dateColumnWithBorder,
                        isLastInWeek && styles.dateColumnWeekEndBorder,
                      )}
                      style={{ backgroundColor: dateItem.headerBg }}
                    >
                      {dateItem.date}
                    </div>
                    {isLastInWeek && (
                      <>
                        <InfoTooltip
                          text="Плановые значения за неделю"
                          position="bottom"
                          delay={1000}
                          textWrap
                          className={styles.tooltip}
                        >
                          <div className={clsx(styles.weekGroupHeader, 'has-tooltip-indicator')}>
                            План нед.
                          </div>
                        </InfoTooltip>
                        <InfoTooltip
                          text="Прогнозные значения выполнения плана за неделю"
                          position="bottom"
                          delay={1000}
                          textWrap
                          className={styles.tooltip}
                        >
                          <div
                            className={clsx(styles.weekGroupMergedHeader, 'has-tooltip-indicator')}
                          >
                            Прогноз нед.
                          </div>
                        </InfoTooltip>
                      </>
                    )}
                  </React.Fragment>
                );
              })}
            </>
          </div>
        </div>
      </div>
    </div>
  );
};
