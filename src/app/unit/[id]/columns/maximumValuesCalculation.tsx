import { formatCurrencyRub, formatPercent } from '@/utils/format';
import { columnHelper, WIDTHS } from './utils';

const BACKGROUND_COLOR = '#F4ECFF';
const commonThStyles = () => ({
  backgroundColor: BACKGROUND_COLOR,
});

export default columnHelper.group({
  id: 'accounting-maximum',
  header: 'Расчёт максимум',
  meta: { thStyles: commonThStyles },
  columns: [
    columnHelper.accessor('maxCpm', {
      header: 'Макс CPM',
      id: 'maxCpm',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Расчётная максимальная цена за 1000 показов, при которой товар будет работать в 0.',
      },
      cell: ({ row }) => formatCurrencyRub(row.original.maxCpm),
    }),
    columnHelper.accessor('maxCpc', {
      header: 'Макс цена клика',
      id: 'maxCpc',
      size: WIDTHS.LG,

      meta: { thStyles: commonThStyles, tooltipText: 'Макс. CPC' },
      cell: ({ row }) => formatCurrencyRub(row.original.maxCpc),
    }),
    columnHelper.accessor('maxCartPrice', {
      header: 'Макс. цена корзины',
      id: 'maxCartPrice',
      size: WIDTHS.LG,

      meta: { thStyles: commonThStyles, tooltipText: 'Макс. цена корзины' },
      cell: ({ row }) => formatCurrencyRub(row.original.maxCartPrice),
    }),
    columnHelper.accessor('maxOrderPrice', {
      header: 'Макс. цена заказа',
      id: 'maxOrderPrice',
      size: WIDTHS.LG,

      meta: { thStyles: commonThStyles, tooltipText: 'Макс. цена заказа' },
      cell: ({ row }) => formatCurrencyRub(row.original.maxOrderPrice),
    }),
    columnHelper.accessor('maxDrr', {
      header: 'Макс. ДРР',
      id: 'maxDrr',
      size: WIDTHS.MD,

      meta: { thStyles: commonThStyles, tooltipText: 'Макс. ДРР' },
      cell: ({ row }) => formatPercent(row.original.maxDrr),
    }),
  ],
});
