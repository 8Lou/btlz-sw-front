import { formatCurrencyRubNullable, formatPercentOrDash, formatValueOrDash } from '@/utils/format';
import UnitEditableCell from '../ui/UnitEditableCell/UnitEditableCell';
import { columnHelper, WIDTHS } from './utils';

const BACKGROUND_COLOR = 'var(--color-unit-th-default)';
const commonThStyles = () => ({
  backgroundColor: BACKGROUND_COLOR,
});

export default columnHelper.group({
  id: 'crr-calculation',
  header: 'Расчёт по ДРР',
  meta: { thStyles: commonThStyles },
  columns: [
    columnHelper.accessor('drrTarget', {
      header: 'Жел. ДРР',
      id: 'drrTarget',
      size: WIDTHS.SM,

      meta: {
        isEditable: true,
        thStyles: commonThStyles,
        tooltipText:
          'Подставьте в колонку BL любой желаемый ДРР товара и справа система выведет расчетные показатели для рекламы и рассчитанную маржу',
        tdClassName: '!px-0',
      },
      cell: ({ cell }) => <UnitEditableCell cell={cell} />,
    }),
    columnHelper.accessor('drrMarg', {
      header: 'Маржа',
      id: 'drrMarg',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Маржа по UNIT экономике с учетом расчетных расходов на РК (ДРР, %)',
      },
      cell: ({ row }) => formatPercentOrDash(row.original.drrMarg),
    }),
    columnHelper.accessor('drrMaxCpm', {
      header: 'Макс CPM',
      id: 'drrMaxCpm',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Расчётная максимальная цена за 1000 показов, при которой товар будет работать в 0.\n\nПревышаете показатель - работаете в минус.\n\nПоказатель динамичен и пересчитывается ежедневно, с учётом конверсий, % выкупа, % органики и других показателей',
      },
      cell: ({ row }) =>
        formatValueOrDash(row.original.drrMaxCpm, (v) => formatCurrencyRubNullable(v)),
    }),
    columnHelper.accessor('drrMaxCpc', {
      header: 'Макс цена клика',
      id: 'drrMaxCpc',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText:
          'Расчётная максимальная цена клика, при которой товар будет работать в 0.\n\nПревышаете показатель - работаете в минус.\n\nПоказатель динамичен и пересчитывается ежедневно, с учётом конверсий, % выкупа, % органики и других показателей',
      },
      cell: ({ row }) =>
        formatValueOrDash(row.original.drrMaxCpc, (v) => formatCurrencyRubNullable(v, 2)),
    }),
  ],
});
