import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

export const DYNAMICS_BG = {
  positive: 'var(--color-weekly-positive-alpha)',
  negative: 'var(--color-weekly-negative-alpha)',
  neutral: 'var(--color-gray-light)',
} as const;

export const DYNAMICS_BG_CLASS = {
  positive: 'bg-weekly-positive-alpha',
  negative: 'bg-weekly-negative-alpha',
  neutral: 'bg-gray-light',
} as const;

/**
 * Стабильный псевдо-случайный процент в диапазоне [-50, 99] по seed.
 * TODO: убрать после подключения API с реальными данными.
 */
export function getStableRandomPercent(seedId: number): number {
  const seed = seedId * 9301 + 49297;
  const t = Math.sin(seed) * 10000;
  const u = t - Math.floor(t);
  const min = -50;
  const max = 99;
  const value = u * (max - min) + min;
  return Math.round(value * 10) / 10;
}

export function getDynamicsBackgroundStyle(value: number): { backgroundColor: string } {
  const backgroundColor =
    value > 0 ? DYNAMICS_BG.positive : value < 0 ? DYNAMICS_BG.negative : DYNAMICS_BG.neutral;
  return { backgroundColor };
}

export function getDynamicsBackgroundClassName(value: number): string {
  return value > 0 ? DYNAMICS_BG_CLASS.positive : value < 0 ? DYNAMICS_BG_CLASS.negative : DYNAMICS_BG_CLASS.neutral;
}

type RowWithDynamics = Pick<MonthlyPlanningRow, 'orders_sum_dynamics_percent' | 'nm_id'>;

export function getDynamicsPercentValue(row: RowWithDynamics): number {
  const value = row.orders_sum_dynamics_percent as number | null | undefined;
  if (value != null && Number.isFinite(value)) return value;
  const seedId = typeof row.nm_id === 'number' && Number.isFinite(row.nm_id) ? row.nm_id : 0;
  return getStableRandomPercent(seedId);
}

export function getDynamicsBgStyleForRow(row: RowWithDynamics): { backgroundColor: string } {
  const value = getDynamicsPercentValue(row);
  return getDynamicsBackgroundStyle(value);
}
