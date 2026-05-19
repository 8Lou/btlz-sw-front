import {
  alignDurationForTariff,
  allowedDurationsFor,
  draftFromCabinet,
} from '../lib/draftFromCabinet';
import { MIN_OPTION_LINE_QTY } from '../lib/editModeQtyConstants';
import type { TariffPageAction, TariffPageState } from './types';

function nonNegativeQty(qty: number): number {
  if (!Number.isFinite(qty)) return MIN_OPTION_LINE_QTY;

  return Math.max(MIN_OPTION_LINE_QTY, Math.floor(qty));
}

function toViewModeClearDraft(state: TariffPageState, activeCabinetSid: string): TariffPageState {
  return { ...state, mode: 'view', draft: null, activeCabinetSid, appliedPromo: null };
}

export const tariffPageInitialState: TariffPageState = {
  mode: 'view',
  activeCabinetSid: '',
  draft: null,
  appliedPromo: null,
};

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
        appliedPromo: null,
      };
    case 'EXIT_EDIT_MODE':
      return {
        ...state,
        mode: 'view',
        draft: null,
        appliedPromo: null,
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
    case 'TOGGLE_MODULE': {
      if (!state.draft) return state;

      if (state.draft.tariff === 'trial') return state;

      const { module: key } = action;
      const nextOn = !state.draft.modules[key];

      return {
        ...state,
        draft: {
          ...state.draft,
          modules: { ...state.draft.modules, [key]: nextOn },
        },
      };
    }
    case 'SET_SKU_PACK_QTY': {
      if (!state.draft) return state;

      const qty = nonNegativeQty(action.qty);

      return {
        ...state,
        draft: {
          ...state.draft,
          skuPacks: { ...state.draft.skuPacks, [action.size]: qty },
        },
      };
    }
    case 'SET_EXTRA_USERS': {
      if (!state.draft) return state;

      return {
        ...state,
        draft: { ...state.draft, extraUsers: nonNegativeQty(action.qty) },
      };
    }
    case 'SET_APPLIED_PROMO':
      return { ...state, appliedPromo: action.promo };
    case 'CLEAR_PROMO':
      return { ...state, appliedPromo: null };
    default:
      return state;
  }
}
