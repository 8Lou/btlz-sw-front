import { formatCurrencyRub, formatPercent } from '@/utils/format';
import { columnHelper, WIDTHS } from './utils';

const BACKGROUND_COLOR = '#FFF0EC';
const commonThStyles = () => ({
  backgroundColor: BACKGROUND_COLOR,
});

export default columnHelper.group({
  id: 'margin-calculation-with-crr',
  header: 'Расчет по Марже с ДРР',
  meta: {
    thStyles: commonThStyles,
  },
  columns: [
    columnHelper.accessor('margWithDrrTargetMarg', {
      header: 'Желаемая Маржа с ДРР',
      id: 'margWithDrrTargetMarg',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Укажите желаемую маржинальность для расчета (заполняется вручную)',
      },
      cell: ({ row }) => formatPercent(row.original.margWithDrrTargetMarg),
    }),
    columnHelper.accessor('margWithDrrCurrentDrr', {
      header: 'Нужный ДРР',
      id: 'margWithDrrCurrentDrr',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Расчетный ДРР, при котором вы получите желаемую маржу товара',
      },
      cell: ({ row }) => formatPercent(row.original.margWithDrrCurrentDrr),
    }),
    columnHelper.accessor('margWithDrrMaxCpm', {
      header: 'Макс CPM',
      id: 'margWithDrrMaxCpm',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Расчетный максимальный CPM для рекламы. Старайтесь ориентироваться больше на ДРР',
      },
      cell: ({ row }) => formatCurrencyRub(row.original.margWithDrrMaxCpm),
    }),
    columnHelper.accessor('margWithDrrMaxCpc', {
      header: 'Макс цена клика',
      id: 'margWithDrrMaxCpc',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Расчетная максимальная цена клика, при которой вы получите желаемую маржу',
      },
      cell: ({ row }) => formatCurrencyRub(row.original.margWithDrrMaxCpc),
    }),
  ],
});
