import { MICRO_REVENUE_LIMIT_90D } from '@/shared/config/billing';

const REVENUE_WARN_RATIO = 0.7;
const REVENUE_CAUTION_RATIO = 0.9;

export function revenueBarFillClass(ratio: number, isMicro: boolean, over: boolean): string {
  if (over && isMicro) return 'bg-success';

  if (over) return 'bg-warning';

  if (ratio > REVENUE_CAUTION_RATIO) return 'bg-warning';

  if (ratio > REVENUE_WARN_RATIO) return 'bg-yellow-300';

  return 'bg-success';
}

export function microRevenueLimit(limit?: number): number {
  return limit ?? MICRO_REVENUE_LIMIT_90D;
}
