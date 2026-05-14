import type { BillingCabinet } from '@/entities/cabinet';
import { ALLOWED_DURATIONS } from '@/app/api-mock/billing/_config/prices';
import type { CabinetConfig, DurationDays, SkuPackSize, TariffKey } from '@/entities/tariff';

import type { TariffPageAction, TariffPageState } from './types';

function toViewModeClearDraft(state: TariffPageState, activeCabinetSid: string): TariffPageState {
  return { ...state, mode: 'view', draft: null, activeCabinetSid };
}

export const tariffPageInitialState: TariffPageState = {
  mode: 'view',
  activeCabinetSid: '',
  draft: null,
};

function emptySkuPacks(): Record<SkuPackSize, number> {
  return { 10: 0, 50: 0, 100: 0, 500: 0 };
}

function allowedDurationsFor(tariff: TariffKey): readonly DurationDays[] {
  return ALLOWED_DURATIONS[tariff] as readonly DurationDays[];
}

function alignDurationForTariff(tariff: TariffKey, durationDays: DurationDays): DurationDays {
  const list = allowedDurationsFor(tariff);

  if (list.includes(durationDays)) return durationDays;

  return list[0];
}

function draftFromCabinet(cabinet: BillingCabinet): CabinetConfig {
  const sub = cabinet.activeSubscription;

  if (!sub) {
    const cfg: CabinetConfig = {
      cabinetId: cabinet.sid,
      tariff: 'pro',
      durationDays: 30,
      modules: { gem: false, fin: false },
      skuPacks: emptySkuPacks(),
      extraUsers: 0,
    };

    cfg.durationDays = alignDurationForTariff(cfg.tariff, cfg.durationDays);

    return cfg;
  }

  const cfg: CabinetConfig = {
    cabinetId: cabinet.sid,
    tariff: sub.tariff,
    durationDays: sub.durationDays,
    modules: { ...sub.modules },
    skuPacks: { ...sub.sku_packs },
    extraUsers: sub.extra_users,
  };

  cfg.durationDays = alignDurationForTariff(cfg.tariff, cfg.durationDays);

  return cfg;
}

export function tariffPageReducer(
  state: TariffPageState,
  action: TariffPageAction,
): TariffPageState {
  switch (action.type) {
    case 'INIT': {
      const first = action.cabinets[0];

      return toViewModeClearDraft(state, first?.sid ?? '');
    }
    case 'SET_ACTIVE_CABINET':
      return toViewModeClearDraft(state, action.sid);
    case 'ENTER_EDIT_MODE':
      return {
        ...state,
        mode: 'edit',
        activeCabinetSid: action.cabinet.sid,
        draft: draftFromCabinet(action.cabinet),
      };
    case 'EXIT_EDIT_MODE':
      return {
        ...state,
        mode: 'view',
        draft: null,
      };
    case 'SET_TARIFF': {
      if (!state.draft) return state;

      const durationDays = alignDurationForTariff(action.tariff, state.draft.durationDays);

      return {
        ...state,
        draft: {
          ...state.draft,
          tariff: action.tariff,
          durationDays,
        },
      };
    }
    case 'SET_DURATION': {
      if (!state.draft) return state;

      const { tariff } = state.draft;

      if (!allowedDurationsFor(tariff).includes(action.durationDays)) return state;

      return {
        ...state,
        draft: { ...state.draft, durationDays: action.durationDays },
      };
    }
    default:
      return state;
  }
}
