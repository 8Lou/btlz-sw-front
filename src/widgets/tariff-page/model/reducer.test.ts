import type { ActiveSubscription, BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import { MIN_OPTION_LINE_QTY } from '../lib/editModeQtyConstants';
import { tariffPageInitialState, tariffPageReducer } from './reducer';

function cab(overrides: Partial<BillingCabinet> = {}): BillingCabinet {
  return {
    id: 'cab-test-id',
    sid: 's1',
    name: 'C1',
    revenue90d: 0,
    activeSubscription: null,
    ...overrides,
  };
}

function activeSub(overrides: Partial<ActiveSubscription>): ActiveSubscription {
  return {
    id: 'sub-id',
    tariff: 'pro',
    status: 'active',
    expires_at: '2099-01-01',
    durationDays: 30,
    modules: { gem: false, fin: false },
    sku_packs: {
      10: MIN_OPTION_LINE_QTY,
      50: MIN_OPTION_LINE_QTY,
      100: MIN_OPTION_LINE_QTY,
      500: MIN_OPTION_LINE_QTY,
    },
    extra_users: MIN_OPTION_LINE_QTY,
    recurrent_enabled: false,
    cancelled_at: null,
    ...overrides,
  };
}

const twoCabinets = [
  cab({ sid: 'a', name: 'A', id: 'cab-a' }),
  cab({ sid: 'b', name: 'B', revenue90d: 1, id: 'cab-b' }),
];

describe('tariffPageReducer', () => {
  it('INIT: первый кабинет, view, draft=null', () => {
    const next = tariffPageReducer(tariffPageInitialState, { type: 'INIT', cabinets: twoCabinets });

    expect(next.activeCabinetSid).toBe('a');
    expect(next.mode).toBe('view');
    expect(next.draft).toBeNull();
  });

  it('INIT: пустой список кабинетов', () => {
    const next = tariffPageReducer(tariffPageInitialState, { type: 'INIT', cabinets: [] });

    expect(next.activeCabinetSid).toBe('');
    expect(next.draft).toBeNull();
  });

  it('SET_ACTIVE_CABINET: sid, сброс draft и view', () => {
    let s = tariffPageReducer(tariffPageInitialState, { type: 'INIT', cabinets: twoCabinets });

    s = tariffPageReducer(s, { type: 'ENTER_EDIT_MODE', cabinet: twoCabinets[0]! });
    s = tariffPageReducer(s, { type: 'SET_ACTIVE_CABINET', sid: 'b' });
    expect(s.activeCabinetSid).toBe('b');
    expect(s.mode).toBe('view');
    expect(s.draft).toBeNull();
  });

  it('ENTER_DOKUPKA_MODE: dokupka intent', () => {
    const c = cab({
      sid: 'x',
      activeSubscription: activeSub({ tariff: 'pro' }),
    });
    const s = tariffPageReducer(tariffPageInitialState, { type: 'ENTER_DOKUPKA_MODE', cabinet: c });

    expect(s.mode).toBe('edit');
    expect(s.editIntent).toBe('dokupka');
    expect(s.draft?.explicitRenewal).toBe(false);
  });

  it('ENTER_EDIT_MODE: без подписки — Pro по умолчанию', () => {
    const c = cab({ sid: 'x', activeSubscription: null });
    const s = tariffPageReducer(tariffPageInitialState, { type: 'ENTER_EDIT_MODE', cabinet: c });

    expect(s.mode).toBe('edit');
    expect(s.draft).toMatchObject({
      cabinetId: 'x',
      tariff: 'pro',
      durationDays: 30,
      modules: { gem: false, fin: false },
      extraUsers: MIN_OPTION_LINE_QTY,
    });
    expect(s.draft?.skuPacks).toEqual({
      10: MIN_OPTION_LINE_QTY,
      50: MIN_OPTION_LINE_QTY,
      100: MIN_OPTION_LINE_QTY,
      500: MIN_OPTION_LINE_QTY,
    });
  });

  it('ENTER_EDIT_MODE: маппинг активной подписки', () => {
    const c = cab({
      sid: 'z',
      activeSubscription: activeSub({
        id: '1',
        tariff: 'micro',
        modules: { gem: true, fin: false },
        sku_packs: {
          10: 2,
          50: MIN_OPTION_LINE_QTY,
          100: MIN_OPTION_LINE_QTY,
          500: MIN_OPTION_LINE_QTY,
        },
        extra_users: 1,
      }),
    });
    const s = tariffPageReducer(tariffPageInitialState, { type: 'ENTER_EDIT_MODE', cabinet: c });

    expect(s.draft).toMatchObject({
      cabinetId: 'z',
      tariff: 'micro',
      durationDays: 30,
      modules: { gem: true, fin: false },
      extraUsers: 1,
    });
    expect(s.draft?.skuPacks[10]).toBe(2);
  });

  it('EXIT_EDIT_MODE: view и draft=null', () => {
    let s = tariffPageReducer(tariffPageInitialState, {
      type: 'ENTER_EDIT_MODE',
      cabinet: cab(),
    });

    s = tariffPageReducer(s, { type: 'EXIT_EDIT_MODE' });
    expect(s.mode).toBe('view');
    expect(s.draft).toBeNull();
  });

  it('SET_TARIFF без draft не меняет состояние', () => {
    let s = tariffPageReducer(tariffPageInitialState, { type: 'INIT', cabinets: twoCabinets });

    s = tariffPageReducer(s, { type: 'SET_TARIFF', tariff: 'pro' });
    expect(s.draft).toBeNull();
  });

  it('SET_TARIFF: trial → pro, duration 3 → 30', () => {
    const trialCab = cab({
      activeSubscription: activeSub({
        id: 't',
        tariff: 'trial',
        durationDays: 3,
      }),
    });
    let s = tariffPageReducer(tariffPageInitialState, {
      type: 'ENTER_EDIT_MODE',
      cabinet: trialCab,
    });

    expect(s.draft?.durationDays).toBe(3);
    s = tariffPageReducer(s, { type: 'SET_TARIFF', tariff: 'pro' });
    expect(s.draft?.tariff).toBe('pro');
    expect(s.draft?.durationDays).toBe(30);
  });

  it('SET_TARIFF: pro → micro, duration 90 → 30', () => {
    const proCab = cab({
      activeSubscription: activeSub({
        id: 'p',
        durationDays: 90,
      }),
    });
    let s = tariffPageReducer(tariffPageInitialState, { type: 'ENTER_EDIT_MODE', cabinet: proCab });

    expect(s.draft?.durationDays).toBe(90);
    s = tariffPageReducer(s, { type: 'SET_TARIFF', tariff: 'micro' });
    expect(s.draft?.tariff).toBe('micro');
    expect(s.draft?.durationDays).toBe(30);
  });

  it('SET_DURATION: разрешённое значение применяется', () => {
    let s = tariffPageReducer(tariffPageInitialState, {
      type: 'ENTER_EDIT_MODE',
      cabinet: cab({ activeSubscription: activeSub({ id: 'p' }) }),
    });

    s = tariffPageReducer(s, { type: 'SET_DURATION', durationDays: 180 });
    expect(s.draft?.durationDays).toBe(180);
  });

  it('SET_DURATION: недопустимое для тарифа игнорируется', () => {
    let s = tariffPageReducer(tariffPageInitialState, {
      type: 'ENTER_EDIT_MODE',
      cabinet: cab({
        activeSubscription: activeSub({ id: 'm', tariff: 'micro' }),
      }),
    });

    s = tariffPageReducer(s, { type: 'SET_DURATION', durationDays: 90 });
    expect(s.draft?.durationDays).toBe(30);
  });

  it('TOGGLE_MODULE: переключает gem', () => {
    let s = tariffPageReducer(tariffPageInitialState, {
      type: 'ENTER_EDIT_MODE',
      cabinet: cab({ activeSubscription: activeSub({ id: 'p' }) }),
    });

    expect(s.draft?.modules.gem).toBe(false);
    s = tariffPageReducer(s, { type: 'TOGGLE_MODULE', module: 'gem' });
    expect(s.draft?.modules.gem).toBe(true);
    s = tariffPageReducer(s, { type: 'TOGGLE_MODULE', module: 'gem' });
    expect(s.draft?.modules.gem).toBe(false);
  });

  it('TOGGLE_MODULE: при trial не меняет модули', () => {
    let s = tariffPageReducer(tariffPageInitialState, {
      type: 'ENTER_EDIT_MODE',
      cabinet: cab({
        activeSubscription: activeSub({ id: 't', tariff: 'trial', durationDays: 3 }),
      }),
    });

    expect(s.draft?.modules.gem).toBe(false);
    s = tariffPageReducer(s, { type: 'TOGGLE_MODULE', module: 'gem' });
    expect(s.draft?.modules.gem).toBe(false);
  });

  it('SET_SKU_PACK_QTY: количество для размера 50', () => {
    let s = tariffPageReducer(tariffPageInitialState, {
      type: 'ENTER_EDIT_MODE',
      cabinet: cab({ activeSubscription: activeSub({ id: 'p' }) }),
    });

    expect(s.draft?.skuPacks[50]).toBe(MIN_OPTION_LINE_QTY);
    s = tariffPageReducer(s, { type: 'SET_SKU_PACK_QTY', size: 50, qty: 1 });
    expect(s.draft?.skuPacks[50]).toBe(1);
    s = tariffPageReducer(s, { type: 'SET_SKU_PACK_QTY', size: 50, qty: MIN_OPTION_LINE_QTY });
    expect(s.draft?.skuPacks[50]).toBe(MIN_OPTION_LINE_QTY);
  });

  it('SET_EXTRA_USERS: неотрицательное qty', () => {
    let s = tariffPageReducer(tariffPageInitialState, {
      type: 'ENTER_EDIT_MODE',
      cabinet: cab({ activeSubscription: activeSub({ id: 'p' }) }),
    });

    s = tariffPageReducer(s, { type: 'SET_EXTRA_USERS', qty: 4 });
    expect(s.draft?.extraUsers).toBe(4);
    s = tariffPageReducer(s, { type: 'SET_EXTRA_USERS', qty: -1 });
    expect(s.draft?.extraUsers).toBe(MIN_OPTION_LINE_QTY);
  });

  it('SET_APPLIED_PROMO и CLEAR_PROMO', () => {
    let s = tariffPageReducer(tariffPageInitialState, { type: 'ENTER_EDIT_MODE', cabinet: cab() });
    const promo: PromoCode = {
      code: 'WELCOME10',
      discountType: 'percent',
      discountValue: 10,
      firstPaymentOnly: false,
      tariffKey: null,
    };

    s = tariffPageReducer(s, { type: 'SET_APPLIED_PROMO', promo });
    expect(s.appliedPromo).toEqual(promo);
    s = tariffPageReducer(s, { type: 'CLEAR_PROMO' });
    expect(s.appliedPromo).toBeNull();
  });

  it('ENTER_EDIT_MODE сбрасывает appliedPromo', () => {
    let s = tariffPageReducer(tariffPageInitialState, { type: 'ENTER_EDIT_MODE', cabinet: cab() });

    s = tariffPageReducer(s, {
      type: 'SET_APPLIED_PROMO',
      promo: {
        code: 'X',
        discountType: 'percent',
        discountValue: 5,
        firstPaymentOnly: false,
        tariffKey: null,
      },
    });
    s = tariffPageReducer(s, { type: 'ENTER_EDIT_MODE', cabinet: cab({ sid: 'y', id: 'id-y' }) });
    expect(s.appliedPromo).toBeNull();
  });
});
