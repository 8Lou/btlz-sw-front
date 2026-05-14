export type TariffKey = 'trial' | 'micro' | 'pro';

export type ModuleKey = 'gem' | 'fin';

export type SkuPackSize = 10 | 50 | 100 | 500;

export const BASE_PRICES: Record<TariffKey, number> = {
  trial: 0,
  micro: 3000,
  pro: 10000,
};

export const BASE_SKU: Record<TariffKey, number> = {
  trial: 10,
  micro: 20,
  pro: 200,
};

export const BASE_USERS: Record<TariffKey, number> = {
  trial: 1,
  micro: 1,
  pro: 3,
};

export const EXTRA_USER_PRICE = 1500;

export const MODULE_PRICES: Record<ModuleKey, number> = {
  gem: 3000,
  fin: 3000,
};

export const SKU_PACK_PRICES: Record<SkuPackSize, number> = {
  10: 1000,
  50: 4000,
  100: 6000,
  500: 25000,
};

export type DurationDiscountKey = 30 | 60 | 90 | 180 | 360;

export type CabinetCountDiscountKey = 1 | 2 | 3 | 4;

export const DURATION_DISCOUNTS: Record<DurationDiscountKey, number> = {
  30: 0,
  60: 0.1,
  90: 0.15,
  180: 0.2,
  360: 0.25,
};

export const CABINET_COUNT_DISCOUNTS: Record<CabinetCountDiscountKey, number> = {
  1: 0,
  2: 0.15,
  3: 0.2,
  4: 0.25,
};

export const ALLOWED_DURATIONS = {
  trial: [3],
  micro: [30],
  pro: [30, 60, 90, 180, 360],
} as const;

export const MICRO_REVENUE_LIMIT_90D = 9_000_000;
