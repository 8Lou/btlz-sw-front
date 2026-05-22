import { buildPricingConfig } from '@/app/api-mock/billing/_config/pricingConfig';
import type { PromoCode } from '@/entities/billing-promo';
import type { BillingCabinet, CabinetConfig, Subscription } from '@/entities/tariff';
import {
  applyPromocode,
  cabinetCountDiscount,
  calcCabinet,
  calcCredit,
  calcInlineDokupka,
  calcTotal,
  classifyChange,
  durationDiscount,
  INLINE_DOKUPKA_BUNDLE_THRESHOLD_DAYS,
  microBlockReason,
  withDefaultActivateFlags,
} from '@/entities/tariff';

const pricing = buildPricingConfig();

const baseSub = (overrides: Partial<Subscription> = {}): Subscription => ({
  tariff: 'micro',
  durationDays: 30,
  daysRemaining: 15,
  modules: { gem: false, fin: false },
  skuPacks: { 10: 0, 50: 0, 100: 0, 500: 0 },
  extraUsers: 0,
  ...overrides,
});

const baseCfg = (overrides: Partial<CabinetConfig> = {}): CabinetConfig =>
  withDefaultActivateFlags({
    cabinetId: 'c1',
    tariff: 'pro',
    durationDays: 30,
    modules: { gem: false, fin: false },
    skuPacks: { 10: 0, 50: 0, 100: 0, 500: 0 },
    extraUsers: 0,
    ...overrides,
  });

const cab = (sid: string, sub: Subscription | null, revenue90d = 0): BillingCabinet => ({
  sid,
  revenue90d,
  activeSubscription: sub,
});

describe('durationDiscount', () => {
  it('Pro 30 без скидки', () => {
    expect(durationDiscount(pricing, 'pro', 30)).toBe(0);
  });
  it('Pro 60 — 10%', () => {
    expect(durationDiscount(pricing, 'pro', 60)).toBeCloseTo(0.1);
  });
  it('Pro 180 — 20%', () => {
    expect(durationDiscount(pricing, 'pro', 180)).toBeCloseTo(0.2);
  });
  it('Pro 360 — 25%', () => {
    expect(durationDiscount(pricing, 'pro', 360)).toBeCloseTo(0.25);
  });
  it('Micro без скидки за длительность', () => {
    expect(durationDiscount(pricing, 'micro', 30)).toBe(0);
  });
});

describe('cabinetCountDiscount', () => {
  it('3 Pro — 20%', () => {
    expect(cabinetCountDiscount(pricing, 3)).toBeCloseTo(0.2);
  });
});

describe('calcCabinet — база Pro', () => {
  it('Pro 30: база 10000 ₽ за период', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 1 };
    const r = calcCabinet(baseCfg({ durationDays: 30 }), ctx);

    expect(r.baseDisc).toBe(10000);
  });
  it('Pro 60: скидка 10%', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 1 };
    const r = calcCabinet(baseCfg({ durationDays: 60 }), ctx);

    expect(r.baseDisc).toBe(18000);
  });
  it('Pro 180: скидка 20%', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 1 };
    const r = calcCabinet(baseCfg({ durationDays: 180 }), ctx);

    expect(r.baseDisc).toBe(48000);
  });
  it('Pro 360: скидка 25%', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 1 };
    const r = calcCabinet(baseCfg({ durationDays: 360 }), ctx);

    expect(r.baseDisc).toBe(90000);
  });
});

describe('calcCabinet — модули', () => {
  it('Pro: модули со скидкой за длительность и за число кабинетов', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 3 };
    const r = calcCabinet(
      baseCfg({
        durationDays: 30,
        modules: { gem: true, fin: true },
      }),
      ctx,
    );
    const expectedPer = Math.round(3000 * (1 - 0 - 0.2));

    expect(r.modulesDisc).toBe(expectedPer * 2);
  });
  it('Micro: модули без скидок', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 3 };
    const r = calcCabinet(
      baseCfg({
        tariff: 'micro',
        durationDays: 30,
        modules: { gem: true, fin: false },
      }),
      ctx,
    );

    expect(r.modulesDisc).toBe(3000);
    expect(r.modules[0].discounted).toBe(3000);
  });
});

describe('calcCabinet — SKU', () => {
  it('SKU без скидок при qty > 1', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 1 };
    const r = calcCabinet(
      baseCfg({
        skuPacks: { 10: 2, 50: 0, 100: 0, 500: 0 },
      }),
      ctx,
    );

    expect(r.skuPacksTotal).toBe(2000);
  });
});

describe('calcCabinet — extraUsers', () => {
  it('Pro: extraUsers только со скидкой за длительность', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 3 };
    const r = calcCabinet(
      baseCfg({
        durationDays: 180,
        extraUsers: 2,
      }),
      ctx,
    );
    const gross = 1500 * 2 * 6;

    expect(r.extraUsersTotal).toBe(Math.round(gross * (1 - 0.2)));
    expect(r.extraUserUnitRub).toBe(Math.round(r.extraUsersTotal / 2));
    expect(r.cabinetDiscount).toBeGreaterThan(0);
  });
  it('Pro: extraUserUnitRub при нуле доп. пользователей — цена одного места за период', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 1 };
    const r = calcCabinet(
      baseCfg({
        durationDays: 180,
        extraUsers: 0,
      }),
      ctx,
    );
    const months = 6;
    const unit = Math.round(pricing.extraUserPrice * months * (1 - 0.2));

    expect(r.extraUsersTotal).toBe(0);
    expect(r.extraUserUnitRub).toBe(unit);
  });
  it('Micro: extraUsers без скидок', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 1 };
    const r = calcCabinet(
      baseCfg({
        tariff: 'micro',
        durationDays: 30,
        extraUsers: 2,
      }),
      ctx,
    );

    expect(r.extraUsersTotal).toBe(3000);
    expect(r.extraUserUnitRub).toBe(1500);
  });
});

describe('calcTotal multi-cabinet', () => {
  it('3 Pro в заказе — 20% cabinetDiscount на base+modules', () => {
    const configs: CabinetConfig[] = [
      baseCfg({ cabinetId: 'a', durationDays: 30 }),
      baseCfg({ cabinetId: 'b', durationDays: 30 }),
      baseCfg({ cabinetId: 'd', durationDays: 30 }),
    ];
    const cabinets: BillingCabinet[] = [cab('a', null), cab('b', null), cab('d', null)];
    const t = calcTotal(configs, cabinets, { pricing });

    expect(t.totalActiveCabinets).toBe(3);
    expect(t.perCabinet.every((c) => c.baseDisc === 8000)).toBe(true);
  });
});

describe('activate today', () => {
  it('новый модуль с флагом «с сегодня» добавляет activateTodayTotal', () => {
    const activeSub = baseSub({ tariff: 'pro', durationDays: 30, daysRemaining: 15 });
    const cfg = baseCfg({
      tariff: 'pro',
      durationDays: 30,
      modules: { gem: true, fin: false },
      activateModuleToday: { gem: true, fin: false },
    });
    const ctx = { pricing, activeSubscription: activeSub, totalActiveProCabinets: 1 };
    const line = calcCabinet(cfg, ctx);
    const expectedModuleToday = Math.round((3000 * 15) / 30);

    expect(line.activateTodayModules).toHaveLength(1);
    expect(line.activateTodayModules[0].total).toBe(expectedModuleToday);
    expect(line.activateTodayTotal).toBe(expectedModuleToday);
    expect(line.subtotal).toBeGreaterThan(
      calcCabinet({ ...cfg, activateModuleToday: { gem: false, fin: false } }, ctx).subtotal,
    );
  });

  it('SKU delta с флагом «с сегодня»', () => {
    const activeSub = baseSub({
      tariff: 'pro',
      skuPacks: { 10: 0, 50: 1, 100: 0, 500: 0 },
    });
    const cfg = baseCfg({
      tariff: 'pro',
      skuPacks: { 10: 2, 50: 1, 100: 0, 500: 0 },
      activateSkuPackToday: { 10: true, 50: false, 100: false, 500: false },
    });
    const line = calcCabinet(cfg, {
      pricing,
      activeSubscription: activeSub,
      totalActiveProCabinets: 1,
    });

    expect(line.activateTodaySkuPacks).toEqual([
      expect.objectContaining({ size: 10, qty: 2, days: activeSub.daysRemaining }),
    ]);
  });
});

describe('renewal', () => {
  it('тот же тариф и период — isRenewal без credit', () => {
    const activeSub = baseSub({ tariff: 'pro', durationDays: 30, daysRemaining: 10 });
    const cfg = baseCfg({ tariff: 'pro', durationDays: 30 });
    const line = calcCabinet(cfg, {
      pricing,
      activeSubscription: activeSub,
      totalActiveProCabinets: 1,
    });

    expect(line.isRenewal).toBe(true);
    expect(line.isUpgrade).toBe(false);
    expect(line.credit).toBe(0);
  });
});

describe('calcInlineDokupka', () => {
  it('докупка модуля при daysRemaining >= 30 без бандла', () => {
    const activeSub = baseSub({ tariff: 'pro', daysRemaining: 45, durationDays: 90 });
    const cabinet = cab('c1', activeSub);
    const cfg = baseCfg({
      cabinetId: 'c1',
      tariff: 'pro',
      modules: { gem: true, fin: false },
    });
    const result = calcInlineDokupka({ config: cfg, cabinet, durationDays: 60, pricing });

    expect(result).not.toBeNull();
    expect(result?.needsBundledRenewal).toBe(false);
    expect(result?.bundledTariffPrice).toBe(0);
    expect(result?.modules).toHaveLength(1);
  });

  it('докупка при daysRemaining < 30 включает бандл продления', () => {
    const activeSub = baseSub({
      tariff: 'micro',
      daysRemaining: INLINE_DOKUPKA_BUNDLE_THRESHOLD_DAYS - 1,
    });
    const cabinet = cab('c1', activeSub);
    const cfg = baseCfg({
      cabinetId: 'c1',
      tariff: 'micro',
      modules: { gem: true, fin: false },
    });
    const result = calcInlineDokupka({ config: cfg, cabinet, durationDays: 30, pricing });

    expect(result?.needsBundledRenewal).toBe(true);
    expect(result?.bundledTariffPrice).toBe(pricing.basePrices.micro);
    expect(result?.effectiveDays).toBe(activeSub.daysRemaining + 30);
  });

  it('без дельты — null', () => {
    const activeSub = baseSub();
    const cabinet = cab('c1', activeSub);
    const cfg = baseCfg({ tariff: 'micro', modules: { gem: false, fin: false } });

    expect(calcInlineDokupka({ config: cfg, cabinet, durationDays: 30, pricing })).toBeNull();
  });
});

describe('credit', () => {
  it('trial → Pro 180 с модулями: ручной расчёт совпадает', () => {
    const activeSub = baseSub({ tariff: 'trial', durationDays: 3, daysRemaining: 2 });
    const newCfg = baseCfg({
      durationDays: 180,
      modules: { gem: true, fin: true },
    });
    const ctx = { pricing, activeSubscription: activeSub, totalActiveProCabinets: 1 };
    const line = calcCabinet(newCfg, ctx);
    const months = 6;
    const baseGross = 10000 * months;
    const baseDisc = Math.round(baseGross * (1 - 0.2));
    const modLine = Math.round(3000 * months * (1 - 0.2));
    const newFullPrice = baseDisc + modLine * 2;
    const expectedCredit = Math.round((newFullPrice * 2) / 180);

    expect(line.credit).toBe(expectedCredit);
    expect(line.creditDays).toBe(2);
    expect(calcCredit(activeSub, newCfg, pricing)).toBe(expectedCredit);
  });
  it('micro → pro: credit ≈ цена Pro за 30 дн × доля оставшихся дней', () => {
    const activeSub = baseSub({ tariff: 'micro', durationDays: 30, daysRemaining: 15 });
    const newCfg = baseCfg({ durationDays: 30 });
    const ctx = { pricing, activeSubscription: activeSub, totalActiveProCabinets: 1 };
    const line = calcCabinet(newCfg, ctx);
    const pro30Full = calcCabinet(baseCfg({ durationDays: 30 }), {
      pricing,
      activeSubscription: null,
      totalActiveProCabinets: 1,
    }).baseDisc;
    const expectedCredit = Math.round((pro30Full * 15) / 30);

    expect(line.creditDays).toBe(15);
    expect(line.credit).toBe(expectedCredit);
    expect(line.subtotal).toBe(
      pro30Full + line.skuPacksTotal + line.extraUsersTotal - expectedCredit,
    );
  });
  it('Pro → Pro (дольше период): при ≤7 дн. до конца — без зачёта', () => {
    const activeSub = baseSub({ tariff: 'pro', durationDays: 30, daysRemaining: 5 });
    const newCfg = baseCfg({ durationDays: 60 });
    const ctx = { pricing, activeSubscription: activeSub, totalActiveProCabinets: 1 };
    const line = calcCabinet(newCfg, ctx);

    expect(line.isUpgrade).toBe(true);
    expect(line.credit).toBe(0);
    expect(line.creditDays).toBe(0);
  });
  it('credit не включает skuPacksTotal', () => {
    const activeSub = baseSub({ tariff: 'micro', durationDays: 30, daysRemaining: 10 });
    const withSku = baseCfg({
      skuPacks: { 10: 1, 50: 0, 100: 0, 500: 0 },
    });
    const noSku = baseCfg({
      skuPacks: { 10: 0, 50: 0, 100: 0, 500: 0 },
    });

    expect(calcCredit(activeSub, withSku, pricing)).toBe(calcCredit(activeSub, noSku, pricing));
  });
});

describe('calcCabinet — промокод', () => {
  const promoPercent10 = (): PromoCode => ({
    code: 'WELCOME10',
    discountType: 'percent',
    discountValue: 10,
    firstPaymentOnly: false,
    tariffKey: null,
  });

  const promoFixed = (): PromoCode => ({
    code: 'SAVE1000',
    discountType: 'fixed',
    discountValue: 1000,
    firstPaymentOnly: true,
    tariffKey: null,
  });

  it('percent: уменьшает subtotal после строки до зачёта', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 1 };
    const plain = calcCabinet(baseCfg({ durationDays: 30 }), ctx);
    const withPromo = calcCabinet(baseCfg({ durationDays: 30 }), ctx, promoPercent10());

    expect(plain.promoDiscount).toBe(0);
    expect(withPromo.promoDiscount).toBe(1000);
    expect(withPromo.subtotal).toBe(9000);
  });

  it('fixed: не уходит ниже нуля', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 1 };
    const withPromo = calcCabinet(baseCfg({ durationDays: 30, tariff: 'micro' }), ctx, {
      ...promoFixed(),
      discountValue: 500_000,
    });

    expect(withPromo.promoDiscount).toBe(3000);
    expect(withPromo.subtotal).toBe(0);
  });

  it('не применяется при несовпадении tariffKey', () => {
    const ctx = { pricing, activeSubscription: null, totalActiveProCabinets: 1 };
    const withPromo = calcCabinet(baseCfg({ durationDays: 30, tariff: 'micro' }), ctx, {
      ...promoPercent10(),
      tariffKey: 'pro',
    });

    expect(withPromo.promoDiscount).toBe(0);
  });
});

describe('applyPromocode', () => {
  it('WELCOME10 — 10%', () => {
    const r = applyPromocode(50_000, 10_000, { type: 'percent', percent: 10 });

    expect(r.promoBase).toBe(40_000);
    expect(r.promoDiscount).toBe(4000);
    expect(r.final).toBe(46_000);
  });
  it('BLACK50 — 50%', () => {
    const r = applyPromocode(100_000, 20_000, { type: 'percent', percent: 50 });

    expect(r.promoBase).toBe(80_000);
    expect(r.promoDiscount).toBe(40_000);
    expect(r.final).toBe(60_000);
  });
  it('fixed amount', () => {
    const r = applyPromocode(30_000, 5000, { type: 'fixed', amountRub: 7000 });

    expect(r.promoBase).toBe(25_000);
    expect(r.promoDiscount).toBe(7000);
    expect(r.final).toBe(23_000);
  });
  it('промо не на extraUsersTotal', () => {
    const subtotal = 20_000;
    const extra = 5000;
    const r = applyPromocode(subtotal, extra, { type: 'percent', percent: 20 });

    expect(r.promoBase).toBe(15_000);
    expect(r.promoDiscount).toBe(3000);
  });
});

describe('classifyChange', () => {
  it('trial → micro upgrade', () => {
    expect(
      classifyChange({ tariff: 'trial', durationDays: 3 }, { tariff: 'micro', durationDays: 30 }),
    ).toEqual({
      isUpgrade: true,
      isDowngrade: false,
      isSameTariff: false,
      isRenewal: false,
    });
  });
  it('micro → pro upgrade', () => {
    expect(
      classifyChange({ tariff: 'micro', durationDays: 30 }, { tariff: 'pro', durationDays: 30 }),
    ).toEqual({
      isUpgrade: true,
      isDowngrade: false,
      isSameTariff: false,
      isRenewal: false,
    });
  });
  it('pro → micro downgrade', () => {
    expect(
      classifyChange({ tariff: 'pro', durationDays: 30 }, { tariff: 'micro', durationDays: 30 }),
    ).toEqual({
      isUpgrade: false,
      isDowngrade: true,
      isSameTariff: false,
      isRenewal: false,
    });
  });
  it('micro → micro 30→30 renewal', () => {
    expect(
      classifyChange({ tariff: 'micro', durationDays: 30 }, { tariff: 'micro', durationDays: 30 }),
    ).toEqual({
      isUpgrade: false,
      isDowngrade: false,
      isSameTariff: true,
      isRenewal: true,
    });
  });
  it('pro 30→60 — upgrade, не renewal', () => {
    expect(
      classifyChange({ tariff: 'pro', durationDays: 30 }, { tariff: 'pro', durationDays: 60 }),
    ).toEqual({
      isUpgrade: true,
      isDowngrade: false,
      isSameTariff: false,
      isRenewal: false,
    });
  });
});

describe('microBlockReason', () => {
  it('ниже лимита — null', () => {
    expect(microBlockReason({ revenue90d: 9_000_000 }, pricing)).toBeNull();
  });
  it('9_000_001 — сообщение не null', () => {
    expect(microBlockReason({ revenue90d: 9_000_001 }, pricing)).toContain('выручка');
    expect(microBlockReason({ revenue90d: 9_000_001 }, pricing)).toContain('9 млн');
  });
});

describe('calcTotal с промокодом', () => {
  it('уменьшает total', () => {
    const configs = [baseCfg({ cabinetId: 'x' })];
    const cabinets = [cab('x', null)];
    const plain = calcTotal(configs, cabinets, { pricing });
    const withPromo = calcTotal(configs, cabinets, {
      pricing,
      promo: { type: 'percent', percent: 10 },
    });

    expect(withPromo.total).toBeLessThan(plain.total);
    expect(withPromo.promoDiscount).toBeGreaterThan(0);
  });
});
