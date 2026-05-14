import type { ActiveSubscription, BillingCabinet } from '@/entities/cabinet';
import { tariffPageInitialState, tariffPageReducer } from './reducer';

function cab(overrides: Partial<BillingCabinet> = {}): BillingCabinet {
  return {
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
    sku_packs: { 10: 0, 50: 0, 100: 0, 500: 0 },
    extra_users: 0,
    ...overrides,
  };
}

const twoCabinets = [cab({ sid: 'a', name: 'A' }), cab({ sid: 'b', name: 'B', revenue90d: 1 })];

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

  it('ENTER_EDIT_MODE: без подписки — Pro по умолчанию', () => {
    const c = cab({ sid: 'x', activeSubscription: null });
    const s = tariffPageReducer(tariffPageInitialState, { type: 'ENTER_EDIT_MODE', cabinet: c });

    expect(s.mode).toBe('edit');
    expect(s.draft).toMatchObject({
      cabinetId: 'x',
      tariff: 'pro',
      durationDays: 30,
      modules: { gem: false, fin: false },
      extraUsers: 0,
    });
    expect(s.draft?.skuPacks).toEqual({ 10: 0, 50: 0, 100: 0, 500: 0 });
  });

  it('ENTER_EDIT_MODE: маппинг активной подписки', () => {
    const c = cab({
      sid: 'z',
      activeSubscription: activeSub({
        id: '1',
        tariff: 'micro',
        modules: { gem: true, fin: false },
        sku_packs: { 10: 2, 50: 0, 100: 0, 500: 0 },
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
});
