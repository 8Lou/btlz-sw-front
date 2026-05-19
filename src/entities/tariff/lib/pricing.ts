import type { PromoCode } from '@/entities/billing-promo/model/types';

import type {
  BillingCabinet,
  CabinetCalc,
  CabinetConfig,
  ChangeClassification,
  DurationDays,
  ModuleCalc,
  ModuleKey,
  PricingConfig,
  SkuPackCalc,
  Subscription,
  TariffKey,
  TotalCalc,
  ValidatedPromocode,
} from '../model/types';

const TARIFF_RANK: Record<TariffKey, number> = { trial: 0, micro: 1, pro: 2 };

const PRO_UPGRADE_CREDIT_BLOCKS_BELOW_REMAINING_DAYS = 7;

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
    return { isUpgrade: false, isDowngrade: false, isSameTariff: false };
  }

  const rankCur = TARIFF_RANK[current.tariff];
  const rankNext = TARIFF_RANK[next.tariff];

  if (rankNext > rankCur) {
    return { isUpgrade: true, isDowngrade: false, isSameTariff: false };
  }

  if (rankNext < rankCur) {
    return { isUpgrade: false, isDowngrade: true, isSameTariff: false };
  }

  if (next.durationDays > current.durationDays) {
    return { isUpgrade: true, isDowngrade: false, isSameTariff: false };
  }

  if (next.durationDays < current.durationDays) {
    return { isUpgrade: false, isDowngrade: true, isSameTariff: false };
  }

  return { isUpgrade: false, isDowngrade: false, isSameTariff: true };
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
  const months = config.durationDays / 30;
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
      : Math.round(
          pricing.extraUserPrice * months * (isPro ? 1 - dDisc : 1),
        );

  const classifyTariff = ctx.activeSubscription
    ? { tariff: ctx.activeSubscription.tariff, durationDays: ctx.activeSubscription.durationDays }
    : null;
  const change = classifyChange(classifyTariff, {
    tariff: config.tariff,
    durationDays: config.durationDays,
  });
  const isUpgrade = change.isUpgrade;

  let credit = 0;
  let creditDays = 0;

  if (isUpgrade && ctx.activeSubscription) {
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

  const prePromoTotal = baseDisc + modulesDisc + skuPacksTotal + extraUsersTotal;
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
    credit,
    creditDays,
    promoDiscount,
    subtotal,
    isUpgrade,
    durationDiscount: dDisc,
    cabinetDiscount: cDisc,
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
