import { formatRevenueRub } from '@/utils/formatRevenueRub';
import type { BillingCabinet, PricingConfig } from '../model/types';

export function microBlockReason(
  cabinet: Pick<BillingCabinet, 'revenue90d'>,
  pricing: Pick<PricingConfig, 'microRevenueLimit90d'>,
): string | null {
  if (cabinet.revenue90d <= pricing.microRevenueLimit90d) return null;

  return `выручка ${formatRevenueRub(cabinet.revenue90d)} превышает лимит 9 млн / 90 дней`;
}
