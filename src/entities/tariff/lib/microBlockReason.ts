import type { BillingCabinet, PricingConfig } from '../model/types';

function formatRevenueRub(n: number): string {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    const fixed = n % 1_000_000 === 0 ? 0 : 1;

    return `${m.toFixed(fixed).replace('.', ',')} млн ₽`;
  }

  if (n >= 1_000) return `${Math.round(n / 1_000)} тыс ₽`;

  return `${n} ₽`;
}

export function microBlockReason(
  cabinet: Pick<BillingCabinet, 'revenue90d'>,
  pricing: Pick<PricingConfig, 'microRevenueLimit90d'>,
): string | null {
  if (cabinet.revenue90d <= pricing.microRevenueLimit90d) return null;

  return `выручка ${formatRevenueRub(cabinet.revenue90d)} превышает лимит 9 млн / 90 дней`;
}
