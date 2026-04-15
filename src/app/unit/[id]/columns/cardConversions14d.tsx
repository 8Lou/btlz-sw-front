import { formatNumber, formatPercent } from '@/utils/format';
import {
  columnHelper,
  createUnitBackgroundScale,
  createUnitCrBackgroundScale,
  WIDTHS,
} from './utils';

const clickToCartScale = createUnitBackgroundScale([0, 0.5, 1]);
const cartToOrderScale = createUnitBackgroundScale([0, 0.5, 1]);
const clickToOrderScale = createUnitCrBackgroundScale([0, 0.5, 1]);

const BACKGROUND_COLOR = 'var(--color-unit-th-default)';
const commonThStyles = () => ({
  backgroundColor: BACKGROUND_COLOR,
});

const cardConversions14dGroup = columnHelper.group({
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
        tooltipText:
          'Средний показатель кликабельности выбранной карточки товара на основе данных рекламных кампаний за крайние 14Д',
      },
      cell: ({ row }) => formatPercent(row.original.ctrSearch),
    }),
    columnHelper.accessor('clickToCart', {
      header: 'Конв. в корз, %',
      id: 'clickToCart',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Конверсия из клика в корзину за крайние 14Д',
        tdStyles(data) {
          if (!data.clickToCartGradientPercent) return {};

          return clickToCartScale(data.clickToCartGradientPercent);
        },
      },
      cell: ({ row }) => formatPercent(row.original.clickToCart),
    }),
    columnHelper.accessor('cartToOrder', {
      header: 'Конв. в заказ, %',
      id: 'cartToOrder',
      size: WIDTHS.SM,
      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Конверсия из корзины в заказ за крайние 14Д',
        tdStyles(data) {
          if (!data.cartToOrderGradientPercent) return {};

          return cartToOrderScale(data.cartToOrderGradientPercent);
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
          if (!data.clickToOrderGradientPercent) return {};

          return clickToOrderScale(data.clickToOrderGradientPercent);
        },
      },
      cell: ({ row }) => formatPercent(row.original.clickToOrder),
    }),
    columnHelper.accessor('clicksPerCart', {
      header: 'Кликов на 1 корзину',
      id: 'clicksPerCart',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Расчетное количество кликов товара для совершения 1 добавления в корзину',
      },
      cell: ({ row }) => formatNumber(row.original.clicksPerCart),
    }),
    columnHelper.accessor('clicksPerOrder', {
      header: 'Кликов на 1 заказ',
      id: 'clicksPerOrder',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Расчетное количество кликов товара для совершения 1 заказа',
      },
      cell: ({ row }) => formatNumber(row.original.clicksPerOrder),
    }),
    columnHelper.accessor('clicksPerBuyout', {
      header: 'Кликов на 1 выкуп',
      id: 'clicksPerBuyout',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Расчетное количество кликов товара для совершения 1 выкупа',
      },
      cell: ({ row }) => formatNumber(row.original.clicksPerBuyout),
    }),
    columnHelper.accessor('showsPerBuyout', {
      header: 'Показов на 1 выкуп',
      id: 'showsPerBuyout',
      size: WIDTHS.SM,

      meta: {
        thStyles: commonThStyles,
        tooltipText: 'Расчетное количество показов товара для совершения 1 выкупа (продажи)',
      },
      cell: ({ row }) => formatNumber(row.original.showsPerBuyout),
    }),
  ],
});

const promoPerc = columnHelper.accessor('promoPerc', {
  header: 'Процент рекламы',
  id: 'promoPerc',
  size: WIDTHS.SM,

  meta: {
    thStyles: commonThStyles,
    tooltipText:
      'Доля рекламных кликов в общем количестве кликов на карточку товара, где общее кол-во = Реклама + Органика',
  },
  cell: ({ row }) => formatPercent(row.original.promoPerc),
});

export default [cardConversions14dGroup, promoPerc];
