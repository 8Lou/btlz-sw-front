import type { DurationDays, PricingConfig, SkuPackSize, TariffKey } from '@/entities/tariff';

import {
  ALLOWED_DURATIONS,
  BASE_PRICES,
  BASE_SKU,
  BASE_USERS,
  CABINET_COUNT_DISCOUNTS,
  DURATION_DISCOUNTS,
  EXTRA_USER_PRICE,
  MICRO_REVENUE_LIMIT_90D,
  MODULE_PRICES,
  SKU_PACK_PRICES,
} from './prices';

const SKU_PACK_SIZES: readonly SkuPackSize[] = [10, 50, 100, 500];

const DURATION_DISCOUNTS_FULL: Record<DurationDays, number> = {
  3: 0,
  30: DURATION_DISCOUNTS[30],
  60: DURATION_DISCOUNTS[60],
  90: DURATION_DISCOUNTS[90],
  180: DURATION_DISCOUNTS[180],
  360: DURATION_DISCOUNTS[360],
};

export function buildPricingConfig(): PricingConfig {
  return {
    basePrices: { ...BASE_PRICES },
    baseSku: { ...BASE_SKU },
    baseUsers: { ...BASE_USERS },
    extraUserPrice: EXTRA_USER_PRICE,
    modulePrices: { ...MODULE_PRICES },
    skuPackPrices: { ...SKU_PACK_PRICES },
    skuPackSizes: SKU_PACK_SIZES,
    durationDiscounts: { ...DURATION_DISCOUNTS_FULL },
    cabinetCountDiscounts: { ...CABINET_COUNT_DISCOUNTS },
    microRevenueLimit90d: MICRO_REVENUE_LIMIT_90D,
    allowedDurations: ALLOWED_DURATIONS as Record<TariffKey, readonly DurationDays[]>,
  };
}
