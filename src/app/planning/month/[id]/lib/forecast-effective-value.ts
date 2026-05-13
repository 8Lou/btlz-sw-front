import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

/**
 * TODO(backend): вынести расчёт forecastPlanMonthSum на бэкенд и вернуть
 * финальное значение в `row.forecastPlanMonthSum` с учётом:
 * - forecastDaysInStock
 * - forecastMarketPercent
 * - forecastSalesTrend
 * - forecastExternalSales
 * - ordersWithoutExternal
 *
 * После поддержки на бэке удалить фронтовый fallback-расчёт из этого файла.
 */
export function computeForecastSum(
  ordersWithoutExternal: number | null | undefined,
  forecastDaysInStock: number | null | undefined,
  marketPercent: number | null | undefined,
  salesTrend: number | null | undefined,
  externalSales: number | null | undefined,
): number | null {
  if (typeof ordersWithoutExternal !== 'number') return null;

  const days =
    typeof forecastDaysInStock === 'number' && forecastDaysInStock > 0 ? forecastDaysInStock : 30;
  const m = typeof marketPercent === 'number' ? marketPercent : 0;
  const s = typeof salesTrend === 'number' ? salesTrend : 0;
  const e = typeof externalSales === 'number' ? externalSales : 0;
  const base = (ordersWithoutExternal / 30) * days;

  return base * (1 + m + s + e);
}

/**
 * Возвращает значение, которое показываем в forecast-сумме:
 * 1) для orders_sum — фронтовый fallback-расчёт;
 * 2) для остальных типов — серверное поле forecastPlanMonthSum.
 */
export function getEffectiveForecastValue(
  row: MonthlyPlanningRow,
  patch: Partial<MonthlyPlanningRow> | undefined,
  planType: string | undefined,
): number | null {
  const isFrontendComputable = (planType ?? 'orders_sum') === 'orders_sum';
  const salesTrend = patch?.forecastSalesTrend ?? row.forecastSalesTrend;
  const externalSales = patch?.forecastExternalSales ?? row.forecastExternalSales;
  const marketPercent = patch?.forecastMarketPercent ?? row.forecastMarketPercent;
  const daysInStock = patch?.forecastDaysInStock ?? row.forecastDaysInStock;
  const base = patch?.ordersWithoutExternal ?? row.ordersWithoutExternal;
  const computed = isFrontendComputable
    ? computeForecastSum(base, daysInStock, marketPercent, salesTrend, externalSales)
    : null;

  return computed ?? row.forecastPlanMonthSum ?? null;
}
