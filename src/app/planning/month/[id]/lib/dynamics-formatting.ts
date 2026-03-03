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

export function getDynamicsBackgroundStyle(value: number): { backgroundColor: string } {
  const backgroundColor =
    value > 0 ? DYNAMICS_BG.positive : value < 0 ? DYNAMICS_BG.negative : DYNAMICS_BG.neutral;
  return { backgroundColor };
}

export function getDynamicsBackgroundClassName(value: number): string {
  if (value > 0) {
    return DYNAMICS_BG_CLASS.positive;
  }
  if (value < 0) {
    return DYNAMICS_BG_CLASS.negative;
  }
  return DYNAMICS_BG_CLASS.neutral;
}

type RowWithDynamics = Pick<MonthlyPlanningRow, 'ordersDynamicsPrevMonth' | 'nmId'>;

export function getDynamicsPercentValue(row: RowWithDynamics): number | null {
  const value = row.ordersDynamicsPrevMonth;
  if (value != null && Number.isFinite(value)) return value;
  return null;
}

export function getDynamicsBgStyleForRow(row: RowWithDynamics): { backgroundColor: string } {
  const value = getDynamicsPercentValue(row);
  return getDynamicsBackgroundStyle(value ?? 0);
}
