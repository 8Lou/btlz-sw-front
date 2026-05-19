export type TariffKey = 'trial' | 'micro' | 'pro';

export type DurationDays = 3 | 30 | 60 | 90 | 180 | 360;

export type ModuleKey = 'gem' | 'fin';

export type SkuPackSize = 10 | 50 | 100 | 500;

export interface PricingConfig {
  basePrices: Record<TariffKey, number>;
  baseSku: Record<TariffKey, number>;
  baseUsers: Record<TariffKey, number>;
  extraUserPrice: number;
  modulePrices: Record<ModuleKey, number>;
  skuPackPrices: Record<SkuPackSize, number>;
  skuPackSizes: readonly SkuPackSize[];
  durationDiscounts: Record<DurationDays, number>;
  cabinetCountDiscounts: Record<1 | 2 | 3 | 4, number>;
  microRevenueLimit90d: number;
  allowedDurations: Record<TariffKey, readonly DurationDays[]>;
}

export interface CabinetConfig {
  cabinetId: string;
  tariff: TariffKey;
  durationDays: DurationDays;
  modules: Record<ModuleKey, boolean>;
  skuPacks: Record<SkuPackSize, number>;
  extraUsers: number;
}

export interface Subscription {
  tariff: TariffKey;
  durationDays: DurationDays;
  daysRemaining: number;
}

export interface BillingCabinet {
  sid: string;
  revenue90d: number;
  activeSubscription: Subscription | null;
}

export interface ModuleCalc {
  key: ModuleKey;
  gross: number;
  discounted: number;
}

export interface SkuPackCalc {
  size: SkuPackSize;
  qty: number;
  total: number;
}

export interface CabinetCalc {
  cabinetId: string;
  baseRaw: number;
  baseDisc: number;
  modules: ModuleCalc[];
  modulesDisc: number;
  skuPacks: SkuPackCalc[];
  skuPacksTotal: number;
  extraUsersTotal: number;
  extraUserUnitRub: number;
  credit: number;
  creditDays: number;
  promoDiscount: number;
  subtotal: number;
  isUpgrade: boolean;
  durationDiscount: number;
  cabinetDiscount: number;
}

export type ValidatedPromocode =
  | { type: 'percent'; percent: number }
  | { type: 'fixed'; amountRub: number };

export interface TotalCalc {
  perCabinet: CabinetCalc[];
  totalActiveCabinets: number;
  promoBase: number;
  promoDiscount: number;
  total: number;
}

export interface ChangeClassification {
  isUpgrade: boolean;
  isDowngrade: boolean;
  isSameTariff: boolean;
}
