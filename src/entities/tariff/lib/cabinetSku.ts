import type { BillingCabinet } from '@/entities/cabinet';
import type { PricingConfig, TariffKey } from '../model/types';

export function getCabinetTotalSku(
  cabinet: BillingCabinet,
  pricing: Pick<PricingConfig, 'baseSku' | 'skuPackSizes'>,
  tariff?: TariffKey,
): number {
  const sub = cabinet.activeSubscription;

  if (!sub) return 0;

  const resolvedTariff = tariff ?? sub.tariff;
  const baseSku = pricing.baseSku[resolvedTariff] ?? 0;
  const packSku = pricing.skuPackSizes.reduce(
    (sum, size) => sum + size * (sub.sku_packs[size] ?? 0),
    0,
  );

  return baseSku + packSku;
}
