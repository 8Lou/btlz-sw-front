import type { PromoCode } from '@/entities/billing-promo';

import type {
  ActivateTodayModuleLine,
  ActivateTodaySkuLine,
  BillingCabinet,
  CabinetCalc,
  CabinetConfig,
  ChangeClassification,
  DurationDays,
  InlineDokupkaCalc,
  ModuleCalc,
  ModuleKey,
  PricingConfig,
  SkuPackCalc,
  SkuPackSize,
  Subscription,
  TariffKey,
  TotalCalc,
  ValidatedPromocode,
} from '../model/types';

const TARIFF_RANK: Record<TariffKey, number> = { trial: 0, micro: 1, pro: 2 };

const PRO_UPGRADE_CREDIT_BLOCKS_BELOW_REMAINING_DAYS = 7;

export const INLINE_DOKUPKA_BUNDLE_THRESHOLD_DAYS = 30;

export const INLINE_DOKUPKA_BUNDLE_DAYS = 30;

const DAYS_PER_MONTH = 30;

function bracketActiveProCount(count: number): 1 | 2 | 3 | 4 {
  if (count <= 1) return 1;

  if (count >= 4) return 4;

  return count as 1 | 2 | 3 | 4;
}

export function durationDiscount(
  pricing: PricingConfig,
  tariff: TariffKey,
  durationDays: DurationDays,
): number {
  if (tariff !== 'pro') return 0;

  return pricing.durationDiscounts[durationDays];
}

// TEMP: перенести на sw-back (скидка по фактическим дням inline-докупки)
export function getDurationDiscountByDays(pricing: PricingConfig, days: number): number {
  if (days >= 360) return pricing.durationDiscounts[360];

  if (days >= 180) return pricing.durationDiscounts[180];

  if (days >= 90) return pricing.durationDiscounts[90];

  if (days >= 60) return pricing.durationDiscounts[60];

  return 0;
}

export function cabinetCountDiscount(pricing: PricingConfig, activeProCount: number): number {
  return pricing.cabinetCountDiscounts[bracketActiveProCount(activeProCount)];
}

interface TariffChange {
  tariff: TariffKey;
  durationDays: DurationDays;
}

export function classifyChange(
  current: TariffChange | null,
  next: TariffChange,
): ChangeClassification {
  if (!current) {
    return { isUpgrade: false, isDowngrade: false, isSameTariff: false, isRenewal: false };
  }

  const rankCur = TARIFF_RANK[current.tariff];
  const rankNext = TARIFF_RANK[next.tariff];

  if (rankNext > rankCur) {
    return { isUpgrade: true, isDowngrade: false, isSameTariff: false, isRenewal: false };
  }

  if (rankNext < rankCur) {
    return { isUpgrade: false, isDowngrade: true, isSameTariff: false, isRenewal: false };
  }

  if (next.durationDays > current.durationDays) {
    return { isUpgrade: true, isDowngrade: false, isSameTariff: false, isRenewal: false };
  }

  if (next.durationDays < current.durationDays) {
    return { isUpgrade: false, isDowngrade: true, isSameTariff: false, isRenewal: false };
  }

  return { isUpgrade: false, isDowngrade: false, isSameTariff: true, isRenewal: true };
}

interface ApplyPromocodeRes {
  promoBase: number;
  promoDiscount: number;
  final: number;
}

export function applyPromocode(
  subtotal: number,
  extraUsersTotal: number,
  promo: ValidatedPromocode,
): ApplyPromocodeRes {
  const promoBase = Math.max(0, subtotal - extraUsersTotal);
  let promoDiscount =
    promo.type === 'percent'
      ? Math.round((promoBase * promo.percent) / 100)
      : Math.min(Math.round(promo.amountRub), promoBase);

  promoDiscount = Math.min(promoDiscount, promoBase);
  const final = Math.max(0, subtotal - promoDiscount);

  return { promoBase, promoDiscount, final };
}

function moduleEntries(modules: Record<ModuleKey, boolean>): ModuleKey[] {
  return (Object.keys(modules) as ModuleKey[]).filter((k) => modules[k]);
}

interface CalcActivateTodayArgs {
  config: CabinetConfig;
  sub: Subscription;
  pricing: PricingConfig;
}

interface CalcActivateTodayResult {
  activateTodayModules: ActivateTodayModuleLine[];
  activateTodaySkuPacks: ActivateTodaySkuLine[];
  activateTodayExtraUsersDelta: number;
  activateTodayExtraUsersTotal: number;
  activateTodayTotal: number;
}

const EMPTY_ACTIVATE_TODAY: CalcActivateTodayResult = {
  activateTodayModules: [],
  activateTodaySkuPacks: [],
  activateTodayExtraUsersDelta: 0,
  activateTodayExtraUsersTotal: 0,
  activateTodayTotal: 0,
};

// TEMP: перенести на sw-back (activate_today_total и breakdown)
function calcActivateToday({
  config,
  sub,
  pricing,
}: CalcActivateTodayArgs): CalcActivateTodayResult {
  const activateTodayDays = Math.max(0, sub.daysRemaining);
  const activateTodayModules: ActivateTodayModuleLine[] = [];
  const activateTodaySkuPacks: ActivateTodaySkuLine[] = [];
  let activateTodayExtraUsersDelta = 0;
  let activateTodayExtraUsersTotal = 0;

  if (sub.tariff === 'trial' || activateTodayDays <= 0) {
    return EMPTY_ACTIVATE_TODAY;
  }

  for (const key of moduleEntries(config.modules)) {
    if (sub.modules[key]) continue;

    if (!config.activateModuleToday[key]) continue;

    const total = Math.round((pricing.modulePrices[key] * activateTodayDays) / DAYS_PER_MONTH);

    activateTodayModules.push({ key, days: activateTodayDays, total });
  }

  for (const size of pricing.skuPackSizes) {
    const deltaQty = Math.max(0, (config.skuPacks[size] ?? 0) - (sub.skuPacks[size] ?? 0));

    if (deltaQty <= 0) continue;

    if (!config.activateSkuPackToday[size]) continue;

    const total = Math.round(
      (pricing.skuPackPrices[size] * deltaQty * activateTodayDays) / DAYS_PER_MONTH,
    );

    activateTodaySkuPacks.push({ size, qty: deltaQty, days: activateTodayDays, total });
  }

  const extraDelta = Math.max(0, config.extraUsers - sub.extraUsers);

  if (extraDelta > 0 && config.activateExtraUsersToday) {
    activateTodayExtraUsersDelta = extraDelta;
    activateTodayExtraUsersTotal = Math.round(
      (pricing.extraUserPrice * extraDelta * activateTodayDays) / DAYS_PER_MONTH,
    );
  }

  const activateTodayTotal =
    activateTodayModules.reduce((s, m) => s + m.total, 0) +
    activateTodaySkuPacks.reduce((s, p) => s + p.total, 0) +
    activateTodayExtraUsersTotal;

  return {
    activateTodayModules,
    activateTodaySkuPacks,
    activateTodayExtraUsersDelta,
    activateTodayExtraUsersTotal,
    activateTodayTotal,
  };
}

export function previewActivateTodayModuleRub(
  pricing: PricingConfig,
  daysRemaining: number,
  key: ModuleKey,
): number {
  if (daysRemaining <= 0) return 0;

  return Math.round((pricing.modulePrices[key] * daysRemaining) / DAYS_PER_MONTH);
}

export function previewActivateTodaySkuRub(
  pricing: PricingConfig,
  daysRemaining: number,
  size: SkuPackSize,
  deltaQty: number,
): number {
  if (daysRemaining <= 0 || deltaQty <= 0) return 0;

  return Math.round((pricing.skuPackPrices[size] * deltaQty * daysRemaining) / DAYS_PER_MONTH);
}

export function previewActivateTodayExtraUsersRub(
  pricing: PricingConfig,
  daysRemaining: number,
  delta: number,
): number {
  if (daysRemaining <= 0 || delta <= 0) return 0;

  return Math.round((pricing.extraUserPrice * delta * daysRemaining) / DAYS_PER_MONTH);
}

interface CalcCabinetCtx {
  pricing: PricingConfig;
  activeSubscription: Subscription | null;
  totalActiveProCabinets: number;
}

export function calcCabinet(
  config: CabinetConfig,
  ctx: CalcCabinetCtx,
  appliedPromo: PromoCode | null = null,
): CabinetCalc {
  const { pricing } = ctx;
  const months = config.durationDays / DAYS_PER_MONTH;
  const tariff = config.tariff;
  const isPro = tariff === 'pro';
  const dDisc = durationDiscount(pricing, tariff, config.durationDays);
  const cDisc = isPro ? cabinetCountDiscount(pricing, ctx.totalActiveProCabinets) : 0;

  const baseGross = pricing.basePrices[tariff] * months;
  const baseRaw = Math.round(baseGross);
  const baseDisc = isPro ? Math.round(baseGross * (1 - dDisc - cDisc)) : Math.round(baseGross);

  const modules: ModuleCalc[] = moduleEntries(config.modules).map((key) => {
    const gross = Math.round(pricing.modulePrices[key] * months);
    const discounted = isPro
      ? Math.round(pricing.modulePrices[key] * months * (1 - dDisc - cDisc))
      : gross;

    return { key, gross, discounted };
  });
  const modulesDisc = modules.reduce((s, m) => s + m.discounted, 0);

  const skuPacks: SkuPackCalc[] = pricing.skuPackSizes
    .filter((size) => (config.skuPacks[size] ?? 0) > 0)
    .map((size) => {
      const qty = config.skuPacks[size] ?? 0;
      const total = Math.round(pricing.skuPackPrices[size] * qty * months);

      return { size, qty, total };
    });
  const skuPacksTotal = skuPacks.reduce((s, p) => s + p.total, 0);

  const extraGross = pricing.extraUserPrice * config.extraUsers * months;
  const extraUsersTotal = isPro ? Math.round(extraGross * (1 - dDisc)) : Math.round(extraGross);

  const extraUserUnitRub =
    config.extraUsers > 0
      ? Math.round(extraUsersTotal / config.extraUsers)
      : Math.round(pricing.extraUserPrice * months * (isPro ? 1 - dDisc : 1));

  const classifyTariff = ctx.activeSubscription
    ? { tariff: ctx.activeSubscription.tariff, durationDays: ctx.activeSubscription.durationDays }
    : null;
  const change = classifyChange(classifyTariff, {
    tariff: config.tariff,
    durationDays: config.durationDays,
  });
  const isUpgrade = change.isUpgrade;
  const isRenewal = config.explicitRenewal || change.isRenewal;

  const activateToday = ctx.activeSubscription
    ? calcActivateToday({ config, sub: ctx.activeSubscription, pricing })
    : EMPTY_ACTIVATE_TODAY;

  let credit = 0;
  let creditDays = 0;

  if (isUpgrade && !isRenewal && ctx.activeSubscription) {
    const daysRem = Math.max(0, ctx.activeSubscription.daysRemaining);
    const newFullPrice = baseDisc + modulesDisc + extraUsersTotal;
    const skipCreditNearExpiryOnProUpgrade =
      ctx.activeSubscription.tariff === 'pro' &&
      tariff === 'pro' &&
      daysRem <= PRO_UPGRADE_CREDIT_BLOCKS_BELOW_REMAINING_DAYS;

    if (!skipCreditNearExpiryOnProUpgrade) {
      creditDays = daysRem;
      credit = Math.round((newFullPrice * daysRem) / config.durationDays);
    }
  }

  const prePromoTotal =
    baseDisc + modulesDisc + skuPacksTotal + extraUsersTotal + activateToday.activateTodayTotal;
  let promoDiscount = 0;
  let afterPromo = prePromoTotal;

  const promoMatchesTariff =
    appliedPromo !== null &&
    (appliedPromo.tariffKey === null || appliedPromo.tariffKey === config.tariff);

  if (appliedPromo && promoMatchesTariff) {
    if (appliedPromo.discountType === 'percent') {
      afterPromo = Math.round(prePromoTotal * (1 - appliedPromo.discountValue / 100));
      promoDiscount = prePromoTotal - afterPromo;
    } else {
      promoDiscount = Math.min(appliedPromo.discountValue, prePromoTotal);
      afterPromo = Math.max(0, prePromoTotal - appliedPromo.discountValue);
    }
  }

  const subtotal = Math.max(0, afterPromo - credit);

  return {
    cabinetId: config.cabinetId,
    baseRaw,
    baseDisc,
    modules,
    modulesDisc,
    skuPacks,
    skuPacksTotal,
    extraUsersTotal,
    extraUserUnitRub,
    activateTodayModules: activateToday.activateTodayModules,
    activateTodaySkuPacks: activateToday.activateTodaySkuPacks,
    activateTodayExtraUsersDelta: activateToday.activateTodayExtraUsersDelta,
    activateTodayExtraUsersTotal: activateToday.activateTodayExtraUsersTotal,
    activateTodayTotal: activateToday.activateTodayTotal,
    credit,
    creditDays,
    promoDiscount,
    subtotal,
    isUpgrade,
    isRenewal,
    durationDiscount: dDisc,
    cabinetDiscount: cDisc,
  };
}

interface CalcInlineDokupkaArgs {
  config: CabinetConfig;
  cabinet: BillingCabinet;
  durationDays: DurationDays;
  pricing: PricingConfig;
}

// TEMP: перенести на sw-back (inline dokupka breakdown)
export function calcInlineDokupka({
  config,
  cabinet,
  durationDays,
  pricing,
}: CalcInlineDokupkaArgs): InlineDokupkaCalc | null {
  const sub = cabinet.activeSubscription;

  if (!sub || sub.tariff === 'trial') return null;

  const moduleKeys: ModuleKey[] = ['gem', 'fin'];
  const newModuleKeys: ModuleKey[] = moduleKeys.filter((k) => config.modules[k] && !sub.modules[k]);
  const skuPackDeltas = pricing.skuPackSizes
    .map((size) => ({
      size,
      qty: Math.max(0, (config.skuPacks[size] ?? 0) - (sub.skuPacks[size] ?? 0)),
    }))
    .filter((p) => p.qty > 0);
  const extraUsersDelta = Math.max(0, config.extraUsers - sub.extraUsers);

  const hasModules = newModuleKeys.length > 0;
  const hasSkuPacks = skuPackDeltas.length > 0;
  const hasExtraUsers = extraUsersDelta > 0;

  if (!hasModules && !hasSkuPacks && !hasExtraUsers) return null;

  const daysRemaining = Math.max(0, sub.daysRemaining);
  const needsBundledRenewal =
    (hasModules || hasSkuPacks || hasExtraUsers) &&
    daysRemaining < INLINE_DOKUPKA_BUNDLE_THRESHOLD_DAYS;
  const bundledRenewalDays = needsBundledRenewal ? INLINE_DOKUPKA_BUNDLE_DAYS : 0;
  const effectiveDays = daysRemaining + bundledRenewalDays;
  const isMicro = sub.tariff === 'micro';
  const moduleSelectedDuration: DurationDays = isMicro ? 30 : durationDays;

  const modules = newModuleKeys.map((key) => {
    let actualDays: number;
    let dDisc: number;

    if (needsBundledRenewal) {
      actualDays = daysRemaining + bundledRenewalDays;
      dDisc = 0;
    } else {
      actualDays = Math.min(moduleSelectedDuration, daysRemaining);
      dDisc = getDurationDiscountByDays(pricing, actualDays);
    }

    const gross = Math.round((pricing.modulePrices[key] * actualDays) / DAYS_PER_MONTH);
    const total = Math.round(gross * (1 - dDisc));

    return {
      key,
      days: actualDays,
      dDisc,
      gross,
      discountRub: gross - total,
      total,
    };
  });
  const modulesGross = modules.reduce((s, m) => s + m.gross, 0);
  const modulesDiscountRub = modules.reduce((s, m) => s + m.discountRub, 0);
  const modulesTotal = modules.reduce((s, m) => s + m.total, 0);

  const skuPacks: SkuPackCalc[] = skuPackDeltas.map(({ size, qty }) => ({
    size,
    qty,
    total: Math.round((pricing.skuPackPrices[size] * qty * effectiveDays) / DAYS_PER_MONTH),
  }));
  const skuPacksTotal = skuPacks.reduce((s, p) => s + p.total, 0);

  const subDDisc = sub.tariff === 'pro' ? durationDiscount(pricing, 'pro', sub.durationDays) : 0;
  const extraUsersTotal = Math.round(
    (pricing.extraUserPrice * extraUsersDelta * effectiveDays * (1 - subDDisc)) / DAYS_PER_MONTH,
  );

  const bundledTariffPrice = needsBundledRenewal ? Math.round(pricing.basePrices[sub.tariff]) : 0;
  const subtotal = modulesTotal + skuPacksTotal + extraUsersTotal + bundledTariffPrice;

  return {
    cabinetId: cabinet.sid,
    tariff: sub.tariff,
    daysRemaining,
    needsBundledRenewal,
    bundledRenewalDays,
    effectiveDays,
    modules,
    modulesGross,
    modulesDiscountRub,
    modulesTotal,
    skuPacks,
    skuPacksTotal,
    extraUsersDelta,
    extraUsersTotal,
    bundledTariffPrice,
    subtotal,
  };
}

export function totalActiveProCabinets(
  configs: CabinetConfig[],
  cabinets: BillingCabinet[],
): number {
  const byId = new Map(configs.map((c) => [c.cabinetId, c]));

  return cabinets.filter((cab) => {
    const cfg = byId.get(cab.sid);

    if (!cfg) return false;

    const subPro = cab.activeSubscription?.tariff === 'pro';
    const cfgPro = cfg.tariff === 'pro';

    return subPro || cfgPro;
  }).length;
}

interface CalcTotalCtx {
  pricing: PricingConfig;
  promo?: ValidatedPromocode;
}

export function calcTotal(
  configs: CabinetConfig[],
  cabinets: BillingCabinet[],
  ctx: CalcTotalCtx,
): TotalCalc {
  const totalActive = totalActiveProCabinets(configs, cabinets);
  const perCabinet: CabinetCalc[] = [];

  for (const cfg of configs) {
    const cab = cabinets.find((c) => c.sid === cfg.cabinetId);

    if (!cab) continue;

    perCabinet.push(
      calcCabinet(cfg, {
        pricing: ctx.pricing,
        activeSubscription: cab.activeSubscription,
        totalActiveProCabinets: totalActive,
      }),
    );
  }

  const sumSubtotal = perCabinet.reduce((s, c) => s + c.subtotal, 0);
  const sumExtra = perCabinet.reduce((s, c) => s + c.extraUsersTotal, 0);

  if (!ctx.promo) {
    return {
      perCabinet,
      totalActiveCabinets: totalActive,
      promoBase: Math.max(0, sumSubtotal - sumExtra),
      promoDiscount: 0,
      total: sumSubtotal,
    };
  }

  const { promoBase, promoDiscount, final } = applyPromocode(sumSubtotal, sumExtra, ctx.promo);

  return {
    perCabinet,
    totalActiveCabinets: totalActive,
    promoBase,
    promoDiscount,
    total: final,
  };
}

export function calcCredit(
  activeSub: Subscription,
  newConfig: CabinetConfig,
  pricing: PricingConfig,
  totalActiveProCabinets = 1,
): number {
  return calcCabinet(newConfig, {
    pricing,
    activeSubscription: activeSub,
    totalActiveProCabinets,
  }).credit;
}
