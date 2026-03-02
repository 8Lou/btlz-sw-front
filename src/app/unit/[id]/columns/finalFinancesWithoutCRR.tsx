import { formatCurrencyRub, formatPercent } from '@/utils/format';
import { columnHelper, getCalcColor, WIDTHS } from './utils';

const finalFinancesWithoutCRR = [
  columnHelper.group({
    id: 'final-finances-without-crr',
    header: 'Итоговые финансы до ДРР',
    columns: [
      columnHelper.accessor('expenses', {
        header: 'Расходы',
        id: 'expenses',
        size: WIDTHS.XL,
        meta: { tooltipText: 'Стоимость всех расходов на 1 ед. товара' },
        cell: ({ row }) => formatCurrencyRub(row.original.expenses),
      }),
      columnHelper.accessor('profitWithoutAdv', {
        header: 'Прибыль',
        id: 'profitWithoutAdv',
        size: WIDTHS.XL,
        meta: { tooltipText: 'Расчетная прибыль на 1 ед. товара' },
        cell: ({ row }) => formatCurrencyRub(row.original.profitWithoutAdv),
      }),
      columnHelper.accessor('margWithoutAdv', {
        header: 'Маржа',
        id: 'margWithoutAdv',
        size: WIDTHS.SM,

        meta: {
          tooltipText:
            'Расчетная маржинальность с учетом всех расходов на ВБ по UNIT экономике, по средней цене до СПП',
          tdStyles: (row) => {
            return getCalcColor(Number(row.margWithoutAdv), 0.1, 0.15, 0.25);
          },
        },
        cell: ({ row }) => formatPercent(row.original.margWithoutAdv),
      }),
      columnHelper.accessor('roiWithoutAdv', {
        header: 'ROI',
        id: 'roiWithoutAdv',
        size: WIDTHS.SM,

        meta: {
          tooltipText:
            'ROI («Return On Investment», возврат инвестиций) — коэффициент рентабельности инвестиций, который помогает рассчитать окупаемость вложений в проект. Позволяет определить эффективность вложений в товар.',
          tdStyles: (row) => {
            return getCalcColor(Number(row.margWithoutAdv), 0.36, 0.7, 1);
          },
        },
        cell: ({ row }) => formatPercent(row.original.roiWithoutAdv),
      }),
      columnHelper.accessor('forPayWithoutAdv', {
        header: 'На Р/С',
        id: 'forPayWithoutAdv',
        size: WIDTHS.XL,

        meta: {
          tooltipText:
            'Расчет ожидаемой суммы поступления на расчетный счет с продажи 1 ед. товара',
        },
        cell: ({ row }) => formatCurrencyRub(row.original.forPayWithoutAdv),
      }),
    ],
  }),
];

export default finalFinancesWithoutCRR;
