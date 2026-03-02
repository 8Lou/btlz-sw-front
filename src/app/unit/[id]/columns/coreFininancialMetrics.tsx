import { formatCurrencyRub, formatPercent } from '@/utils/format';
import { columnHelper, getCalcBg, WIDTHS } from './utils';
import CurrencyRubCellWithExpenseAccountingToggler from './CurrencyRubCellWithExpenseAccountingToggler';

const coreFinancialMetrics = [
  columnHelper.accessor('buyoutPercent', {
    header: '% выкупа 30Д',
    id: 'buyoutPercent',
    size: WIDTHS.SM,
    meta: {
      tooltipText:
        'Суммарный процент выкупа, рассчитанный накопительным итогом за предыдущие 30 дней, по каждому дню',
      tdStyles: (row) => {
        if (Number(row?.buyoutPercent) > Number(row?.buyoutPercentSpecial)) {
          return getCalcBg('good');
        }
        return getCalcBg('bad');
      },
    },
    cell: ({ row }) => formatPercent(row.original.buyoutPercent),
  }),
  columnHelper.accessor('buyoutPercentSpecial', {
    header: '% выкупа ниша',
    id: 'buyoutPercentSpecial',
    size: WIDTHS.SM,

    meta: { tooltipText: 'Процент выкупа ниша' },
    cell: ({ row }) => formatPercent(row.original.buyoutPercentSpecial),
  }),
  columnHelper.accessor('tax', {
    header: 'Налог, %',
    id: 'tax',
    size: WIDTHS.SM,

    meta: {
      tooltipText:
        'УСН - % налога от цены с СПП\n\nДоходы минус Расходы - цена с СПП минус комиссия МП минус себестоимость и минус доп расходы, умноженная на % налога\n\nОСН - Цена с СПП * 20% налога - цена закупки / WIDTHS.LARGE * 20 (учитывается входящий НДС]',
    },
    cell: ({ row }) => formatPercent(row.original?.tax),
  }),

  columnHelper.accessor('vatPerc', {
    header: 'НДС, %',
    id: 'vatPerc',
    size: WIDTHS.SM,

    meta: { tooltipText: 'Размер ставки НДС, указывается вручную' },
    cell: ({ row }) => formatPercent(row.original?.vatPerc),
  }),
  columnHelper.accessor('taxTotalPerc', {
    header: 'Налог итого, %',
    id: 'taxTotalPerc',
    size: WIDTHS.SM,
    meta: { tooltipText: 'Стоимость налога на 1 ед. товара, руб' },
    cell: ({ row }) => formatPercent(row.original.taxTotalPerc),
  }),
  columnHelper.accessor('taxTotalRub', {
    header: 'Налог, руб',
    id: 'taxTotalRub',
    size: WIDTHS.LG,
    meta: { tooltipText: 'Налог, руб' },
    cell: ({ row }) => formatCurrencyRub(row.original.taxTotalRub),
  }),
  columnHelper.accessor('additionalCosts', {
    header: 'Доп. расходы',
    id: 'additionalCosts',
    size: WIDTHS.LG,

    meta: { tooltipText: 'Любые дополнительные расходы, не учтенные ранее на 1 ед. товара' },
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

    meta: { tooltipText: 'Цена, по которой с нами, как с селлерами, рассчитывается ВБ' },
    cell: ({ row }) => formatCurrencyRub(row.original.discountedPrice),
  }),
  columnHelper.accessor('spp', {
    header: 'СПП',
    id: 'spp',
    size: WIDTHS.SM,

    meta: {
      tooltipText:
        'Скидка постоянного покупателя\n\nНа неё влияют десятки показателей:\n• размеры упаковки\n• категория\n• склад хранения\n• оборачиваемость\n• участие в акциях и т.п.\n\nВ день СПП может появляться и пропадать у одного и того же товара, может меняться. Повлиять на это мы не можем.\n\nСПП выставляет сам ВБ с помощью искусственного интеллекта.\n\nМы считаем фактическую среднюю СПП за день по всем заказам за день.\n\nИменно поэтому данные у вас в кабинете по СПП и рассчитанные средние тут могут отличаться.',
    },
    cell: ({ row }) => formatPercent(row.original.spp),
  }),
  columnHelper.accessor('discountedPriceWithSpp', {
    header: 'Цена с СПП',
    id: 'discountedPriceWithSpp',
    size: WIDTHS.LG,

    meta: {
      tooltipText: 'Фактическая цена продажи, по которой клиент купил товар, с учетом СПП от ВБ',
    },
    cell: ({ row }) => formatCurrencyRub(row.original.discountedPriceWithSpp),
  }),
];

export default coreFinancialMetrics;
