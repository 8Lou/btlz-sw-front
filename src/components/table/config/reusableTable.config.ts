export const DEFAULT_NUMERIC_FIELDS = [
  'count',
  'priceWithSpp',
  'promosCosts',
  'spp',
  'priceWithoutSpp',
  'sum',
  'promoTotalCost',
  'sebesRub',
  'markirovkaRub',
  'tax',
  'vatPerc',
  'additionalCosts',
  'priemkaBaseL',
  'drr',
  'discountedPrice',
  'volume',
  'percMp',
  'turnover',
  'deliveryMpWithBuyoutRub',
  'hranenieRub',
  'buyoutPercent',
  'Кол-во',
  'Цена с СПП за 1 шт',
  'Затраты',
  'СПП',
  'Цена без СПП за шт',
  'Итого сумма',
  'Итого затраты',
] as const;

export const DEFAULT_BOOLEAN_FIELDS = [
  'review',
  'cashback',
  'isReturned',
  'Отзыв',
  'Выплачен кешбэк',
  'Возврат',
] as const;

export const DEFAULT_SELECT_FIELDS = ['taxType'] as const;

export const getDefaultCellValue = (sourceValue: unknown): unknown => {
  if (typeof sourceValue === 'number') {
    return null;
  }

  if (typeof sourceValue === 'boolean') {
    return null;
  }

  if (typeof sourceValue === 'string') {
    return '';
  }

  if (sourceValue instanceof Date) {
    return null;
  }

  return null;
};
