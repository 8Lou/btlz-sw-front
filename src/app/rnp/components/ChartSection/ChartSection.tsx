import React from 'react';
import { MiniChart } from '@/shared/ui/chart';
import { CheckboxStates, ChartData } from '../../types';
import styles from './ChartSection.module.scss';
import clsx from 'clsx';
import useChartAdaptiveResize from '@/hooks/useChartAdaptiveResize';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

interface ChartSectionProps {
  chartsData: ChartData[];
  checkboxStates: CheckboxStates;
  isProduct?: boolean;
}

const LABEL_LIST = [
  {
    title: 'abc топ',
    tooltip: `Все товары, которые приносят прибыль:\r
    - ТОП развитие\r
    - Удерживать\r
    - Развитие\n
    Рассчитывается за крайние 30 дней
  `,
  },
  {
    title: 'abc слив',
    tooltip: `Все товары, которые не имеет смысл развивать и надо вытаскивать из них капитал\n
      Рассчитывается за крайние 30 дней
    `,
  },
  {
    title: 'опасностей',
    tooltip: 'Количество опасностей по карточке товара',
  },
  {
    title: 'abc анализ',
    tooltip: 'Статус карточки по АВС анализу, за крайние 30Д',
  },
  {
    title: 'локал',
    tooltip: `Средний % локальных заказов (заказ с того же региона, что и склад) за крайние 14 дней.\n
      Чем выше показатель - тем лучше загружены склады и тем легче вам подниматься по ключевым запросам в ТОП
    `,
  },
  {
    title: 'остатки',
    tooltip: 'Фактические остатки, доступные к заказу',
  },
  {
    title: 'хватит на',
    tooltip: `Это оборачиваемость - на сколько дней вам хватит товара. По умолчанию считается с учётом % выкупа по каждому товару`,
  },
  {
    title: 'кррр',
    tooltip: (
      <span>
        <b>КРРР</b> - Коэффициент рентабельности рекламных расходов
        <br />
        <br />
        Показывает, какая доля прибыли остаётся после вычета рекламных расходов относительно общей
        прибыли
        <br />
        <br />
        Прибыль с ДРР / Прибыль до ДРР
      </span>
    ),
  },
  {
    title: 'маржа до дрр',
    tooltip: `Расчетная маржинальность с учетом всех расходов по UNIT экономике, по средней цене до СПП`,
  },
  {
    title: 'маржа с дрр',
    tooltip: `Маржа по UNIT экономике с учетом расходов на рекламу`,
  },
];

export const ChartSection: React.FC<ChartSectionProps> = ({
  chartsData,
  checkboxStates,
  isProduct,
}) => {
  const displayCharts = checkboxStates.showActualDataCharts;
  const chartDimensions = useChartAdaptiveResize();

  const formatLabel = (label: string): React.ReactNode => {
    const normalizedLabel = label.trim().toLowerCase();
    const labelData = LABEL_LIST.find((data) => normalizedLabel.includes(data.title));
    let content: React.ReactNode = label;

    if (/маржа/i.test(normalizedLabel)) {
      const [first, ...rest] = label.trim().split(/\s+/);
      const restText = rest.join(' ');
      content = (
        <>
          {first} <span className={styles.labelSubtext}>{restText}</span>
        </>
      );
    }

    if (!labelData?.tooltip) {
      return content;
    }

    return (
      <InfoTooltip text={labelData.tooltip} position="right" delay={1000} textWrap>
        {content}
      </InfoTooltip>
    );
  };

  return (
    <div className={clsx(styles.container, displayCharts && styles.withCharts)}>
      {chartsData.map((item, index) => {
        const rowHasSecond = Boolean(item.labels[1]);
        const valueHasSecond = Boolean(item.values[1]);
        const labelCellStyles = clsx(
          styles.labelCell,
          rowHasSecond && styles.halfCell,
          rowHasSecond && styles.borderBottomLight,
          index === 0 && styles.firstLabelCell,
          !isProduct && 'has-tooltip-indicator',
        );
        return (
          <div
            key={index}
            className={`${styles.row} ${index !== chartsData.length - 1 ? styles.rowBorderBottom : ''}`}
          >
            {displayCharts && (
              <>
                <div className={styles.titleCell}>
                  <div className={styles.titleText}>{item.title}</div>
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
              <div className={labelCellStyles}>
                <div className={styles.labelText}>{formatLabel(item.labels[0])}</div>
              </div>
              {rowHasSecond && (
                <div
                  className={clsx(
                    styles.labelCell,
                    styles.halfCell,
                    !isProduct && 'has-tooltip-indicator',
                  )}
                >
                  <div className={styles.labelText}>{formatLabel(item.labels[1])}</div>
                </div>
              )}
            </div>
            <div className={styles.valueColumn}>
              <div
                className={clsx(
                  styles.valueCell,
                  valueHasSecond && styles.halfCell,
                  rowHasSecond && styles.borderBottomLight,
                )}
                style={{
                  backgroundColor: item.valueColors?.[0] || '',
                }}
              >
                <div
                  className={styles.valueText}
                  style={item.valueTextColors?.[0] ? { color: item.valueTextColors[0] } : undefined}
                  data-cell-value
                >
                  {item.values[0]}
                </div>
              </div>
              {valueHasSecond && (
                <div
                  className={clsx(styles.valueCell, styles.halfCell)}
                  style={{ backgroundColor: item.valueColors?.[1] || '' }}
                >
                  <div
                    className={styles.valueText}
                    style={
                      item.valueTextColors?.[1] ? { color: item.valueTextColors[1] } : undefined
                    }
                    data-cell-value
                  >
                    {item.values[1]}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
