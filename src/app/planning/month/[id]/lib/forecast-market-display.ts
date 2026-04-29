import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import { formatNumber } from '@/utils/format';

export function getMarketPeriodsVolumeDiff(
  row: Pick<MonthlyPlanningRow, 'marketPeriod1' | 'marketPeriod2'>,
): number {
  return (Number(row.marketPeriod2) || 0) - (Number(row.marketPeriod1) || 0);
}

export function formatForecastMarketPercentLabel(value: unknown): string {
  if (value == null || !Number.isFinite(Number(value))) return '—';
  const num = Number(value) * 100;
  if (num === 0) return '0%';
  const sign = num > 0 ? '+' : '';
  return `${sign}${formatNumber(Math.abs(num), 2)}%`;
}

export function formatForecastMarketPercentCellLabel(
  row: Pick<MonthlyPlanningRow, 'marketPeriod1' | 'marketPeriod2' | 'forecastMarketPercent'>,
): string {
  const diff = getMarketPeriodsVolumeDiff(row);
  let label = formatForecastMarketPercentLabel(row.forecastMarketPercent);
  const isSignedPercentLabel = label.endsWith('%') && label !== '0%';

  if (diff < 0 && isSignedPercentLabel) {
    label = `-${label.replace(/^\+/, '')}`;
  }
  if (diff > 0 && isSignedPercentLabel && !label.startsWith('+')) {
    label = `+${label}`;
  }
  return label;
}

export function getForecastMarketPercentTdClassName(
  row: MonthlyPlanningRow,
  neutralClassName: string,
): string {
  const value = row.forecastMarketPercent;
  if (value == null || !Number.isFinite(Number(value))) return neutralClassName;

  const diff = getMarketPeriodsVolumeDiff(row);
  if (diff < 0) return 'bg-danger-clarity!';
  if (diff > 0) return 'bg-success-light!';
  return neutralClassName;
}
