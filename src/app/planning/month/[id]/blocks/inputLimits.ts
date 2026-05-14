export const PLAN_MONTH_INPUT_LIMITS = {
  priceRub: 99_999_999,
  smallExpenseRub: 9_999_999,
  revenueRub: 999_999_999,
  count: 999_999_999,
  daysInStock: 999,
  percent: 10,
  adExpenseRub: 99_999_999,
} as const;

type ParseValue = (value: string) => number | null;

export const withMaxValue =
  (parseValue: ParseValue, maxValue: number): ParseValue =>
  (value) => {
    const parsed = parseValue(value);

    if (parsed === null) return null;

    return parsed > maxValue ? maxValue : parsed;
  };
