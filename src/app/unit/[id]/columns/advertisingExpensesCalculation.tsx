import { formatCurrencyRubNullable, formatPercentOrDash } from '@/utils/format';
import UnitEditableCell from '../ui/UnitEditableCell/UnitEditableCell';
import { columnHelper, createUnitBackgroundScale, WIDTHS } from './utils';

const margWithAdvScale = createUnitBackgroundScale([0.1, 0.15, 0.25]);
const roiWithAdvScale = createUnitBackgroundScale([0.35, 0.7, 1.2]);

const BACKGROUND_COLOR = '#DEF0FF';
const commonThStyles = () => ({
  backgroundColor: BACKGROUND_COLOR,
});

const advertisingExpensesCalculation = [
  columnHelper.group({
    id: 'advertising-expenses-calculation',
    header: 'Расчет расходов на РК',
    meta: { thStyles: commonThStyles },
    columns: [
      columnHelper.accessor('drr', {
        header: 'ДРР, %',
        id: 'drr',
        size: WIDTHS.SM,

        meta: {
          isEditable: true,
          thStyles: commonThStyles,
          tdClassName: '!px-0',
          tooltipText:
            'Подставьте в колонку BL любой желаемый ДРР товара и справа система выведет расчетные показатели для рекламы и рассчитанную маржу',
        },
        cell: ({ cell }) => <UnitEditableCell cell={cell} />,
      }),
      columnHelper.accessor('orderPromoPrice', {
        header: 'Цена заказа',
        id: 'orderPromoPrice',
        size: WIDTHS.LG,

        meta: {
          thStyles: commonThStyles,
          tooltipText: 'Расчетная стоимость 1 заказа с учетом заданного размера ДРР, %',
        },
        cell: ({ row }) =>
          row.original.orderPromoPrice == null
            ? '—'
            : formatCurrencyRubNullable(row.original.orderPromoPrice),
      }),
      columnHelper.accessor('costPerBuyout', {
        header: 'Цена выкупа',
        id: 'costPerBuyout',
        size: WIDTHS.LG,

        meta: {
          thStyles: commonThStyles,
          tooltipText: 'Расчетная стоимость 1 выкупа с учетом заданного размера ДРР, %',
        },
        cell: ({ row }) =>
          row.original.costPerBuyout == null
            ? '—'
            : formatCurrencyRubNullable(row.original.costPerBuyout),
      }),
    ],
  }),
  columnHelper.group({
    id: 'crr-total-calculation',
    header: 'Расчет итоговых финансов c ДРР',
    meta: { thStyles: commonThStyles, thClassName: 'border-l-gray-600 ' },
    columns: [
      columnHelper.accessor('expensesWithAdv', {
        header: 'Расходы',
        id: 'expensesWithAdv',
        size: WIDTHS.LG,

        meta: {
          thStyles: commonThStyles,
          thClassName: 'border-l-gray-600',
          tdClassName: 'border-l-gray-600',
          tooltipText: 'Стоимость всех расходов на 1 ед. товара с учетом рекламных расходов',
        },
        cell: ({ row }) =>
          row.original.expensesWithAdv == null
            ? '—'
            : formatCurrencyRubNullable(row.original.expensesWithAdv),
      }),
      columnHelper.accessor('profitWithAdv', {
        header: 'Прибыль',
        id: 'profitWithAdv',
        size: WIDTHS.LG,

        meta: {
          thStyles: commonThStyles,
          tooltipText: 'Расчетная прибыль на 1 ед. товара с учетом расходов на рекламу',
        },
        cell: ({ row }) =>
          row.original.profitWithAdv == null
            ? '—'
            : formatCurrencyRubNullable(row.original.profitWithAdv),
      }),
      columnHelper.accessor('margWithAdv', {
        header: 'Маржа',
        id: 'margWithAdv',
        size: WIDTHS.SM,

        meta: {
          thStyles: commonThStyles,
          tooltipText: 'Маржа по UNIT экономике с учетом расчетных расходов на РК (ДРР, %)',
          tdStyles: (row) => {
            return margWithAdvScale(Number(row.margWithAdv));
          },
        },
        cell: ({ row }) => formatPercentOrDash(row.original.margWithAdv),
      }),
      columnHelper.accessor('roiWithAdv', {
        header: 'ROI',
        id: 'roiWithAdv',
        size: WIDTHS.SM,
        meta: {
          thStyles: commonThStyles,
          tooltipText:
            'ROI («Return On Investment», возврат инвестиций) — коэффициент рентабельности инвестиций, который помогает рассчитать окупаемость вложений в проект. Позволяет определить эффективность вложений в товар с учетом ДРР (расходов на рекламу)',
          tdStyles: (row) => {
            return roiWithAdvScale(Number(row.roiWithAdv));
          },
        },
        cell: ({ row }) => formatPercentOrDash(row.original.roiWithAdv),
      }),
      columnHelper.accessor('forPayWithAdv', {
        header: 'На Р/С',
        id: 'forPayWithAdv',
        size: WIDTHS.LG,

        meta: {
          thStyles: commonThStyles,
          tooltipText:
            'Расчет ожидаемой суммы поступления на расчетный счет с продажи 1 ед. товара',
        },
        cell: ({ row }) =>
          row.original.forPayWithAdv == null
            ? '—'
            : formatCurrencyRubNullable(row.original.forPayWithAdv),
      }),
    ],
  }),
];

export default advertisingExpensesCalculation;
