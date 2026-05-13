import { getMonthPlanningWeek5DayCount } from '@/app/planning/month/[id]/lib/week-days';

export type WeekTuple<T> = [T, T, T, T, T];

export function getWeekDays(year: number, month: number): WeekTuple<number> {
  return [7, 7, 7, 7, getMonthPlanningWeek5DayCount(year, month)];
}

/**
 * Возвращает текущие доли (0..1) пяти недель.
 * - planMonth ≤ 0: всё в нулях.
 * - все W1..W5 пусты: дефолт по дням (`days_w_i / sum_days`).
 * - иначе: `(W_i ?? 0) / planMonth` — сумма может не равняться 1, это нормально.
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

/**
 * Меняем долю недели `targetIdx` на `newPct` (0..1) и пропорционально перепаковываем
 * остальные так, чтобы сумма была ровно 1. Если сумма остальных была 0 — раскладываем
 * остаток по дням недель.
 */
export function rescalePcts(
  prev: WeekTuple<number>,
  targetIdx: number,
  newPct: number,
  daysInWeek: WeekTuple<number>,
): WeekTuple<number> {
  const clampedNew = Math.max(0, Math.min(1, newPct));
  const out = [...prev] as WeekTuple<number>;

  out[targetIdx] = clampedNew;

  const remaining = 1 - clampedNew;
  const otherIdxs = [0, 1, 2, 3, 4].filter((i) => i !== targetIdx);
  const oldOthersSum = otherIdxs.reduce((s, i) => s + Math.max(0, prev[i]), 0);

  if (oldOthersSum > 1e-9) {
    const scale = remaining / oldOthersSum;

    for (const i of otherIdxs) out[i] = Math.max(0, prev[i]) * scale;
  } else {
    const otherDaysSum = otherIdxs.reduce((s, i) => s + daysInWeek[i], 0);

    if (otherDaysSum > 0) {
      for (const i of otherIdxs) out[i] = remaining * (daysInWeek[i] / otherDaysSum);
    } else {
      for (const i of otherIdxs) out[i] = 0;
    }
  }

  return out;
}

/** Доли → суммы в рублях. Округляем до целого, погрешность ±1₽ возможна. */
export function pctsToSums(planMonth: number, pcts: WeekTuple<number>): WeekTuple<number> {
  return pcts.map((p) => Math.round(planMonth * p)) as WeekTuple<number>;
}
