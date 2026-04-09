import { formatCurrencyRub, formatPercent } from '@/utils/format';
import { columnHelper, WIDTHS } from './utils';

const BACKGROUND_COLOR = 'var(--color-unit-th-default)';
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
          'Расчётная максимальная цена за 1000 показов, при которой товар будет работать в 0.\n\nПревышаете показатель - работаете в минус.\n\nПоказатель динамичен и пересчитывается ежедневно, с учётом конверсий, % выкупа, % органики и других показателей',
      },
      cell: ({ row }) => formatCurrencyRub(row.original.maxCpm),
    }),
    columnHelper.accessor('maxCpc', {
      header: 'Макс цена клика',
      id: 'maxCpc',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Расчётная максимальная цена клика, при которой товар будет работать в 0.\n\nПревышаете показатель - работаете в минус.\n\nПоказатель динамичен и пересчитывается ежедневно, с учётом конверсий, % выкупа, % органики и других показателей',
      },
      cell: ({ row }) => formatCurrencyRub(row.original.maxCpc, 2),
    }),
    columnHelper.accessor('maxCartPrice', {
      header: 'Макс. цена корзины',
      id: 'maxCartPrice',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Расчётная максимальная цена корзины, при которой товар будет работать в 0.\n\nПревышаете показатель - работаете в минус.\n\nПоказатель динамичен и пересчитывается ежедневно, с учётом конверсий, % выкупа, % органики и других показателей',
      },
      cell: ({ row }) => formatCurrencyRub(row.original.maxCartPrice),
    }),
    columnHelper.accessor('maxOrderPrice', {
      header: 'Макс. цена заказа',
      id: 'maxOrderPrice',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Расчётная максимальная цена заказа, при которой товар будет работать в 0.\n\nПревышаете показатель - работаете в минус.\n\nПоказатель динамичен и пересчитывается ежедневно, с учётом конверсий, % выкупа, % органики и других показателей',
      },
      cell: ({ row }) => formatCurrencyRub(row.original.maxOrderPrice),
    }),
    columnHelper.accessor('maxDrr', {
      header: 'Макс. ДРР',
      id: 'maxDrr',
      size: WIDTHS.MD,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Расчётный максимальный ДРР, при котором товар будет работать в 0.\n\nПревышаете показатель - работаете в минус.\n\nПоказатель динамичен и пересчитывается ежедневно, с учётом конверсий, % выкупа, % органики и других показателей',
      },
      cell: ({ row }) => formatPercent(row.original.maxDrr),
    }),
  ],
});
