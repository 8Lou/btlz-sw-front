import type { WeekNumber } from '@/api';
import { getMonthPlanningWeek5DayCount } from '@/app/planning/month/[id]/lib/week-days';

export type WeekTuple<T> = [T, T, T, T, T];

export const PLANNING_WEEK_NUMBERS = [1, 2, 3, 4, 5] as const satisfies readonly WeekNumber[];

export function weekIdxToNumber(weekIdx: number): WeekNumber | null {
  return PLANNING_WEEK_NUMBERS[weekIdx] ?? null;
}

export function getWeekDays(year: number, month: number): WeekTuple<number> {
  return [7, 7, 7, 7, getMonthPlanningWeek5DayCount(year, month)];
}

/**
 * Доли (0..1) пяти недель для отображения в ячейках/шапке.
 * - planMonth ≤ 0: всё в нулях.
 * - все W1..W5 пусты: дефолт по дням (`days_w_i / sum_days`).
 * - иначе: `(W_i ?? 0) / planMonth` — сумма может не равняться 1, это нормально.
 *
 * Запись % делает бэк через `weekPercentPatch`.
 * TEMP: перенести отображаемые доли на бэк (готовые поля в DTO).
 */
export function getCurrentPcts(
  planMonth: number | null,
  weekSums: WeekTuple<number | null>,
  daysInWeek: WeekTuple<number>,
): WeekTuple<number> {
  if (!planMonth || planMonth <= 0) return [0, 0, 0, 0, 0];

  const allNull = weekSums.every((s) => s == null);

  if (allNull) {
    const totalDays = daysInWeek.reduce((sum, d) => sum + d, 0);

    if (totalDays === 0) return [0, 0, 0, 0, 0];

    return daysInWeek.map((d) => d / totalDays) as WeekTuple<number>;
  }

  return weekSums.map((s) => (s ?? 0) / planMonth) as WeekTuple<number>;
}
