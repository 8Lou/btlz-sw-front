import { formatCurrencyRubNullable, formatPercentOrDash, formatValueOrDash } from '@/utils/format';
import { columnHelper, WIDTHS, createUnitBackgroundScale } from './utils';

const margWithoutAdvScale = createUnitBackgroundScale([0.1, 0.15, 0.25]);
const roiWithoutAdvScale = createUnitBackgroundScale([0.35, 0.7, 1.2]);

// TODO: Эти цвета берутся на шару заказчиком без какой-либо преемственности
// Вероятнее всего, они также скоро изменятся, поэтому не стал грузить этими цветами общий конфиг
const BACKGROUND_COLOR = '#FDEFCC';
const financesThStyles = () => ({
  backgroundColor: BACKGROUND_COLOR,
});

const formatPositiveNegative = (value: string | number | null) => {
  const numberValue = Number(value);
  if (numberValue > 0) return { background: 'var(--color-cell-positive)' };
  if (numberValue < 0) return { background: 'var(--color-cell-negative)' };
  return {};
};

const finalFinancesWithoutCRR = [
  columnHelper.group({
    id: 'final-finances-without-crr',
    header: 'Итоговые финансы до ДРР',
    meta: {
      thStyles: financesThStyles,
    },
    columns: [
      columnHelper.accessor('expensesWithoutAdv', {
        header: 'Расходы',
        id: 'expensesWithoutAdv',
        size: WIDTHS.LG,
        meta: {
          tooltipText: 'Стоимость всех расходов на 1 ед. товара',
          thStyles: financesThStyles,
          tdStyles: (row) => formatPositiveNegative(row.expensesWithoutAdv),
        },
        cell: ({ row }) =>
          formatValueOrDash(row.original.expensesWithoutAdv, (v) => formatCurrencyRubNullable(v)),
      }),
      columnHelper.accessor('profitWithoutAdv', {
        header: 'Прибыль',
        id: 'profitWithoutAdv',
        size: WIDTHS.LG,
        meta: {
          tooltipText: 'Расчетная прибыль на 1 ед. товара',
          thStyles: financesThStyles,
          tdStyles: (row) => formatPositiveNegative(row.profitWithoutAdv),
        },
        cell: ({ row }) =>
          formatValueOrDash(row.original.profitWithoutAdv, (v) => formatCurrencyRubNullable(v)),
      }),
      columnHelper.accessor('margWithoutAdv', {
        header: 'Маржа',
        id: 'margWithoutAdv',
        size: WIDTHS.SM,

        meta: {
          tooltipText:
            'Расчетная маржинальность с учетом всех расходов на ВБ по UNIT экономике, по средней цене до СПП',
          thStyles: financesThStyles,
          tdStyles: (row) => {
            return margWithoutAdvScale(Number(row.margWithoutAdv));
          },
        },
        cell: ({ row }) => formatPercentOrDash(row.original.margWithoutAdv),
      }),
      columnHelper.accessor('roiWithoutAdv', {
        header: 'ROI',
        id: 'roiWithoutAdv',
        size: WIDTHS.SM,

        meta: {
          tooltipText:
            'ROI («Return On Investment», возврат инвестиций) — коэффициент рентабельности инвестиций, который помогает рассчитать окупаемость вложений в проект. Позволяет определить эффективность вложений в товар.',
          thStyles: financesThStyles,
          tdStyles: (row) => {
            if (row.roiWithoutAdv == null) return {};
            return roiWithoutAdvScale(Number(row.roiWithoutAdv));
          },
        },
        cell: ({ row }) => formatPercentOrDash(row.original.roiWithoutAdv),
      }),
      columnHelper.accessor('forPayWithoutAdv', {
        header: 'На Р/С',
        id: 'forPayWithoutAdv',
        size: WIDTHS.LG,

        meta: {
          tooltipText:
            'Расчет ожидаемой суммы поступления на расчетный счет с продажи 1 ед. товара',
          thStyles: financesThStyles,
          tdStyles: (row) => formatPositiveNegative(row.forPayWithoutAdv),
        },
        cell: ({ row }) =>
          formatValueOrDash(row.original.forPayWithoutAdv, (v) => formatCurrencyRubNullable(v)),
      }),
    ],
  }),
];

export default finalFinancesWithoutCRR;
