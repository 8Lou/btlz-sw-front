import { formatCurrencyRubNullable, formatPercentOrDash } from '@/utils/format';
import { columnHelper, WIDTHS } from './utils';
import UnitEditableCell from '../ui/UnitEditableCell/UnitEditableCell';

const BACKGROUND_COLOR = '#DEF0FF';
const commonThStyles = () => ({
  backgroundColor: BACKGROUND_COLOR,
});

export default columnHelper.group({
  id: 'margin-calculation-without-crr',
  header: 'Расчёт по Марже до ДРР',
  meta: {
    thStyles: commonThStyles,
  },
  columns: [
    columnHelper.accessor('margWithoutDrrTargetMarg', {
      header: 'Жел. маржа до ДРР',
      id: 'margWithoutDrrTargetMarg',
      size: WIDTHS.SM,

      meta: {
        isEditable: true,
        thStyles: commonThStyles,
        tooltipText: 'Укажите желаемую маржинальность для расчета (заполняется вручную)',
        tdClassName: '!px-0',
      },
      cell: ({ cell }) => <UnitEditableCell cell={cell} />,
    }),
    columnHelper.accessor('margWithoutDrrPriceWithoutSpp', {
      header: 'Цена до СПП',
      id: 'margWithoutDrrPriceWithoutSpp',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Цена, по которой с нами, как с селлерами, рассчитывается ВБ. Рассчитывается на основе желаемой маржи.',
      },
      cell: ({ row }) =>
        row.original.margWithoutDrrPriceWithoutSpp == null
          ? '—'
          : formatCurrencyRubNullable(row.original.margWithoutDrrPriceWithoutSpp),
    }),
    columnHelper.accessor('margWithoutDrrPriceWithSpp', {
      header: 'Цена с СПП',
      id: 'margWithoutDrrPriceWithSpp',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Фактическая цена продажи, по которой клиент купит товар, с учетом СПП от ВБ. Рассчитывается на основе желаемой маржи.',
      },
      cell: ({ row }) =>
        row.original.margWithoutDrrPriceWithSpp == null
          ? '—'
          : formatCurrencyRubNullable(row.original.margWithoutDrrPriceWithSpp),
    }),
    columnHelper.accessor('margWithoutDrrProfit', {
      header: 'Прибыль',
      id: 'margWithoutDrrProfit',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Расчетная прибыль на 1 ед. товара на основе желаемой маржи.',
      },
      cell: ({ row }) =>
        row.original.margWithoutDrrProfit == null
          ? '—'
          : formatCurrencyRubNullable(row.original.margWithoutDrrProfit),
    }),
    columnHelper.accessor('margWithoutDrrRoi', {
      header: 'ROI',
      id: 'margWithoutDrrRoi',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'ROI («Return On Investment», возврат инвестиций(закупки товара), который помогает рассчитать окупаемость вложений в проект. Позволяет определить эффективность вложений в товар.',
      },
      cell: ({ row }) => formatPercentOrDash(row.original.margWithoutDrrRoi),
    }),
  ],
});
