import { formatCurrencyRubNullable, formatPercentOrDash } from '@/utils/format';
import { columnHelper, WIDTHS } from './utils';
import UnitEditableCell from '../ui/UnitEditableCell/UnitEditableCell';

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
      header: 'Жел. маржа с ДРР',
      id: 'margWithDrrTargetMarg',
      size: WIDTHS.SM,

      meta: {
        isEditable: true,
        thStyles: commonThStyles,
        tooltipText: 'Укажите желаемую маржинальность для расчета (заполняется вручную)',
        tdClassName: '!px-0',
      },
      cell: ({ cell }) => <UnitEditableCell cell={cell} />,
    }),
    columnHelper.accessor('margWithDrrCurrentDrr', {
      header: 'Нужный ДРР',
      id: 'margWithDrrCurrentDrr',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Расчетный ДРР, при котором вы получите желаемую маржу товара',
      },
      cell: ({ row }) => formatPercentOrDash(row.original.margWithDrrCurrentDrr),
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
      cell: ({ row }) =>
        row.original.margWithDrrMaxCpm == null
          ? '—'
          : formatCurrencyRubNullable(row.original.margWithDrrMaxCpm),
    }),
    columnHelper.accessor('margWithDrrMaxCpc', {
      header: 'Макс цена клика',
      id: 'margWithDrrMaxCpc',
      size: WIDTHS.LG,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Расчетная максимальная цена клика, при которой вы получите желаемую маржу',
      },
      cell: ({ row }) =>
        row.original.margWithDrrMaxCpc == null
          ? '—'
          : formatCurrencyRubNullable(row.original.margWithDrrMaxCpc, 2),
    }),
  ],
});
