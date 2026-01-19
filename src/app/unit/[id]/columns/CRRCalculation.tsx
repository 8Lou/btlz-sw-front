import { formatCurrencyRub, formatPercent } from '@/utils/format';
import { columnHelper, WIDTHS } from './utils';

const BACKGROUND_COLOR = '#F4ECFF';
const commonThStyles = () => ({
  backgroundColor: BACKGROUND_COLOR,
});

export default columnHelper.group({
  id: 'crr-calculation',
  header: 'Расчёт по ДРР',
  meta: { thStyles: commonThStyles },
  columns: [
    columnHelper.accessor('drrTarget', {
      header: 'Желаемый ДРР',
      id: 'drrTarget',
      size: WIDTHS.SM,

      meta: { thStyles: commonThStyles, tooltipText: 'Расчёт по ДРР' },
      cell: ({ row }) => formatPercent(row.original.drrTarget),
    }),
    columnHelper.accessor('drrMarg', {
      header: 'Маржа',
      id: 'drrMarg',
      size: WIDTHS.SM,

      meta: { thStyles: commonThStyles, tooltipText: 'Рассчитанная маржа по ДРР' },
      cell: ({ row }) => formatPercent(row.original.drrMarg),
    }),
    columnHelper.accessor('drrMaxCpm', {
      header: 'Макс CPM',
      id: 'drrMaxCpm',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Расчётная максимальная цена за 1000 показов, при которой товар будет работать в 0.',
      },
      cell: ({ row }) => formatCurrencyRub(row.original.drrMaxCpm),
    }),
    columnHelper.accessor('drrMaxCpc', {
      header: 'Макс цена клика',
      id: 'drrMaxCpc',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Расчётная максимальная цена клика, при которой товар будет работать в 0.',
      },
      cell: ({ row }) => formatCurrencyRub(row.original.drrMaxCpc),
    }),
  ],
});
