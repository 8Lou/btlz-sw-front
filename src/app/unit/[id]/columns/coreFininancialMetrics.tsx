import { InfoTooltip } from '@/shared/ui/tooltip';
import { formatCurrencyRubNullable, formatPercentOrDash } from '@/utils/format';
import { defaultThStyles } from './consts';
import CurrencyRubCellWithExpenseAccountingToggler from './CurrencyRubCellWithExpenseAccountingToggler';
import { columnHelper, getCalcBg, WIDTHS } from './utils';

const coreFinancialMetrics = [
  columnHelper.accessor('buyoutPercent', {
    header: 'Процент выкупа 30Д',
    id: 'buyoutPercent',
    size: WIDTHS.SM,
    meta: {
      tooltipText:
        'Суммарный процент выкупа, рассчитанный накопительным итогом за предыдущие 30 дней, по каждому дню',
      thStyles: defaultThStyles,
      tdStyles: (row) => {
        if (Number(row?.buyoutPercent) > Number(row?.buyoutPercentSpecial)) {
          return getCalcBg('good');
        }

        return getCalcBg('bad');
      },
    },
    cell: ({ row }) => formatPercentOrDash(row.original.buyoutPercent, 1),
  }),
  columnHelper.accessor('buyoutPercentSpecial', {
    header: 'Процент выкупа ниша',
    id: 'buyoutPercentSpecial',
    size: WIDTHS.SM,

    meta: {
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatPercentOrDash(row.original.buyoutPercentSpecial, 1),
  }),
  columnHelper.accessor('taxType', {
    header: 'Тип\nналого\nобложе\nния',
    id: 'taxType',
    size: WIDTHS.SM,

    meta: {
      headerText: 'Тип налогообложения',
      thStyles: defaultThStyles,
      thClassName: 'whitespace-pre-line',
      tooltipText:
        'УСН - % налога от цены с СПП\n\nДоходы минус Расходы - цена с СПП минус комиссия МП минус себестоимость и минус доп расходы, умноженная на % налога\n\nОСН - Цена с СПП * 20% налога - цена закупки / 120 * 20 (учитывается входящий НДС)',
    },
    cell: ({ row }) => row.original.taxType ?? '—',
  }),
  columnHelper.accessor('tax', {
    header: () => (
      <div className="flex flex-col items-center h-full w-full">
        <InfoTooltip
          text="УСН - % налога от цены с СПП\n\nДоходы минус Расходы - цена с СПП минус комиссия МП минус себестоимость и минус доп расходы, умноженная на % налога\n\nОСН - Цена с СПП * 20% налога - цена закупки / 120 * 20 (учитывается входящий НДС)"
          position="bottom"
          delay={1000}
          parentClassName="flex-1 size-full !flex items-center justify-center"
          className="flex-1"
          textWrap
        >
          Налог, %
        </InfoTooltip>
        {/* TODO: Пока не доступно, ждем апишки от бэка */}
        {/* <OrdersSelect options={['УСН', 'Дох.-Расх.', 'ОСН']} defaultValue="УСН" /> */}
      </div>
    ),
    id: 'tax',
    size: WIDTHS.SM,

    meta: {
      headerText: 'Налог, %',
      thClassName: '!p-0',
      tooltipText: true,
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatPercentOrDash(row.original?.tax),
    enableSorting: false,
  }),

  columnHelper.accessor('vatPerc', {
    header: 'НДС, %',
    id: 'vatPerc',
    size: WIDTHS.SM,

    meta: {
      tooltipText: 'Размер ставки НДС, указывается вручную',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatPercentOrDash(row.original?.vatPerc),
  }),
  columnHelper.group({
    id: 'taxTotal',
    header: 'Налог, итого',
    meta: {
      thStyles: defaultThStyles,
      spanAllRows: true,
      tooltipText: 'Стоимость налога на 1 ед. товара (% + руб)',
    },
    columns: [
      columnHelper.accessor('taxTotalPercWithoutAdv', {
        header: '',
        id: 'taxTotalPercWithoutAdv',
        size: WIDTHS.SM,
        meta: {
          tooltipText: 'Стоимость налога на 1 ед. товара, %',
          thStyles: defaultThStyles,
          hideHeader: true,
        },
        cell: ({ row }) => formatPercentOrDash(row.original.taxTotalPercWithoutAdv, 1),
      }),
      columnHelper.accessor('taxTotalRubWithoutAdv', {
        header: '',
        id: 'taxTotalRubWithoutAdv',
        size: WIDTHS.LG,
        meta: {
          tooltipText: 'Стоимость налога на 1 ед. товара, руб',
          thStyles: defaultThStyles,
          hideHeader: true,
        },
        cell: ({ row }) =>
          row.original.taxTotalRubWithoutAdv == null
            ? '—'
            : formatCurrencyRubNullable(row.original.taxTotalRubWithoutAdv, 2),
      }),
    ],
  }),
  columnHelper.accessor('additionalCosts', {
    header: 'Доп. расходы',
    id: 'additionalCosts',
    size: WIDTHS.LG,

    meta: {
      tooltipText: 'Любые дополнительные расходы, не учтенные ранее на 1 ед. товара',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => (
      <CurrencyRubCellWithExpenseAccountingToggler
        nmId={row.original.nmId}
        value={row.original.additionalCosts}
      ></CurrencyRubCellWithExpenseAccountingToggler>
    ),
  }),
  columnHelper.accessor('discountedPrice', {
    header: 'Цена до СПП',
    id: 'discountedPrice',
    size: WIDTHS.LG,

    meta: {
      tooltipText: 'Цена, по которой с нами, как с селлерами, рассчитывается ВБ',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) =>
      row.original.discountedPrice == null
        ? '—'
        : formatCurrencyRubNullable(row.original.discountedPrice),
  }),
  columnHelper.accessor('spp', {
    header: 'СПП',
    id: 'spp',
    size: WIDTHS.SM,

    meta: {
      tooltipText:
        'Скидка постоянного покупателя\n\nНа неё влияют десятки показателей:\n• размеры упаковки\n• категория\n• склад хранения\n• оборачиваемость\n• участие в акциях и т.п.',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) => formatPercentOrDash(row.original.spp, 1),
  }),
  columnHelper.accessor('discountedPriceWithSpp', {
    header: 'Цена с СПП',
    id: 'discountedPriceWithSpp',
    size: WIDTHS.LG,

    meta: {
      tooltipText: 'Фактическая цена продажи, по которой клиент купил товар, с учетом СПП от ВБ',
      thStyles: defaultThStyles,
    },
    cell: ({ row }) =>
      row.original.discountedPriceWithSpp == null
        ? '—'
        : formatCurrencyRubNullable(row.original.discountedPriceWithSpp),
  }),
];

export default coreFinancialMetrics;
