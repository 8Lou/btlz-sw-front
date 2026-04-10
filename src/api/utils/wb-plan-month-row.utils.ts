import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';

/** Бэкенд может отдавать snake_case и/или числа строками — приводим к camelCase и number. */
const PLANNING_ROW_SNAKE_ALIASES: [string, keyof MonthlyPlanningRow][] = [
  ['price_before_spp', 'priceBeforeSpp'],
  ['price_with_spp', 'priceWithSpp'],
  ['buyout_percent', 'buyoutPercent'],
  ['sebes_rub', 'sebesRub'],
  ['markirovka_rub', 'markirovkaRub'],
  ['perc_mp', 'percMp'],
  ['delivery_mp_with_buyout_rub', 'deliveryMpWithBuyoutRub'],
  ['delivery_mp', 'deliveryMpWithBuyoutRub'],
  ['hranenie_rub', 'hranenieRub'],
  ['acquiring_perc', 'acquiringPerc'],
  ['tax_total_perc', 'taxTotalPerc'],
  ['priemka_rub', 'priemkaRub'],
  ['additional_costs', 'additionalCosts'],
];

export function coercePlanningNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const trimmedValue = value.trim();
    if (trimmedValue === '') return null;
    const numberValue = Number(trimmedValue.replace(',', '.'));
    return Number.isFinite(numberValue) ? numberValue : null;
  }
  return null;
}

export function applySnakeCaseAliases(row: MonthlyPlanningRow): MonthlyPlanningRow {
  let normalizedRow: MonthlyPlanningRow = { ...row };

  for (const [snakeKey, camelKey] of PLANNING_ROW_SNAKE_ALIASES) {
    const camelValue = normalizedRow[camelKey];
    if (!(camelValue == null || camelValue === '')) continue;

    const snakeValue = Reflect.get(row, snakeKey);
    if (snakeValue === undefined || snakeValue === null || snakeValue === '') continue;

    const numberValue = coercePlanningNumber(snakeValue);
    if (numberValue !== null) {
      normalizedRow = { ...normalizedRow, [camelKey]: numberValue };
    }
  }
  return normalizedRow;
}
