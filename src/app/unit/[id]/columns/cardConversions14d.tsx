import { formatNumber, formatPercent } from '@/utils/format';
import { columnHelper, formattingColors, WIDTHS } from './utils';

const BACKGROUND_COLOR = '#F4ECFF';
const commonThStyles = () => ({
  backgroundColor: BACKGROUND_COLOR,
});

export default columnHelper.group({
  id: 'expenses-14d',
  header: 'Конверсии карточки 14Д',
  meta: { thStyles: commonThStyles },
  columns: [
    columnHelper.accessor('ctrSearch', {
      header: 'CTR',
      id: 'ctrSearch',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Показатель кликабельности выбранной карточки товара в ПРК за день',
      },
      cell: ({ row }) => formatPercent(row.original.ctrSearch),
    }),
    columnHelper.accessor('clickToCart', {
      header: 'Конв. в корз, %',
      id: 'clickToCart',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Клик в корзину',
        tdStyles(data) {
          return {
            background: formattingColors[Math.floor(data.clickToCartGradientPercent * 10)],
          };
        },
      },
      cell: ({ row }) => formatPercent(row.original.ctrClickToCart),
    }),
    columnHelper.accessor('cartToOrder', {
      header: 'Конв. в заказ, %',
      id: 'cartToOrder',
      size: WIDTHS.SM,
      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Корзина в заказ',
        tdStyles(data) {
          return {
            background: formattingColors[Math.floor(data.cartToOrderGradientPercent * 10)],
          };
        },
      },
      cell: ({ row }) => formatPercent(row.original.cartToOrder),
    }),
    columnHelper.accessor('clickToOrder', {
      header: 'CR карточки',
      id: 'clickToOrder',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Конверсия из клика в заказ за крайние 14Д',
        tdStyles(data) {
          return {
            background: formattingColors[Math.floor(data.clickToOrderGradientPercent * 10)],
          };
        },
      },
      cell: ({ row }) => formatPercent(row.original.clickToOrder),
    }),
    columnHelper.accessor('clicksPerCart', {
      header: 'Кликов на 1 корзину',
      id: 'clicksPerCart',
      size: WIDTHS.SM,

      meta: { thStyles: commonThStyles, tooltipText: 'Кликов на 1 корзину' },
      cell: ({ row }) => formatNumber(row.original.clicksPerCart),
    }),
    columnHelper.accessor('clicksPerOrder', {
      header: 'Кликов на 1 заказ',
      id: 'clicksPerOrder',
      size: WIDTHS.SM,

      meta: { thStyles: commonThStyles, tooltipText: 'Кликов на 1 заказ' },
      cell: ({ row }) => formatNumber(row.original.clicksPerOrder),
    }),
    columnHelper.accessor('clicksPerBuyout', {
      header: 'Кликов на 1 выкуп',
      id: 'clicksPerBuyout',
      size: WIDTHS.SM,

      meta: { thStyles: commonThStyles, tooltipText: 'Кликов на 1 выкуп' },
      cell: ({ row }) => formatNumber(row.original.clicksPerBuyout),
    }),
    columnHelper.accessor('showsPerBuyout', {
      header: 'Показов на 1 выкуп',
      id: 'showsPerBuyout',
      size: WIDTHS.SM,

      meta: { thStyles: commonThStyles, tooltipText: 'Показов на 1 выкуп' },
      cell: ({ row }) => formatNumber(row.original.showsPerBuyout),
    }),
    columnHelper.accessor('promoPerc', {
      header: '% рекламы',
      id: 'promoPerc',
      size: WIDTHS.SM,

      meta: { thStyles: commonThStyles, tooltipText: '% рекламы' },
      cell: ({ row }) => formatPercent(row.original.promoPerc),
    }),
  ],
});
