import {
  defaultActivateModuleToday,
  defaultActivateSkuPackToday,
} from '@/entities/tariff/lib/defaultActivateFlags';

import {
  alignDurationForTariff,
  allowedDurationsFor,
  draftFromCabinet,
} from '../lib/draftFromCabinet';
import { MIN_OPTION_LINE_QTY } from '../lib/editModeQtyConstants';
import type { TariffPageAction, TariffPageState } from './types';

function nonNegativeQty(qty: number, min = MIN_OPTION_LINE_QTY): number {
  if (!Number.isFinite(qty)) return min;

  return Math.max(min, Math.floor(qty));
}

function clearActivateFlags<T extends TariffPageState['draft']>(draft: NonNullable<T>) {
  return {
    ...draft,
    activateModuleToday: defaultActivateModuleToday(),
    activateSkuPackToday: defaultActivateSkuPackToday(),
    activateExtraUsersToday: false,
  };
}

function toViewModeClearDraft(state: TariffPageState, activeCabinetSid: string): TariffPageState {
  return {
    ...state,
    mode: 'view',
    draft: null,
    activeCabinetSid,
    appliedPromo: null,
    editIntent: 'configure',
  };
}

export const tariffPageInitialState: TariffPageState = {
  mode: 'view',
  activeCabinetSid: '',
  draft: null,
  appliedPromo: null,
  editIntent: 'configure',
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
        editIntent: 'configure',
      };
    case 'ENTER_DOKUPKA_MODE': {
      const draft = clearActivateFlags(draftFromCabinet(action.cabinet));

      return {
        ...state,
        mode: 'edit',
        activeCabinetSid: action.cabinet.sid,
        draft: { ...draft, explicitRenewal: false },
        appliedPromo: null,
        editIntent: 'dokupka',
      };
    }
    case 'EXIT_EDIT_MODE':
      return {
        ...state,
        mode: 'view',
        draft: null,
        appliedPromo: null,
        editIntent: 'configure',
      };
    case 'SET_TARIFF': {
      if (!state.draft) return state;

      const durationDays = alignDurationForTariff(action.tariff, state.draft.durationDays);

      return {
        ...state,
        editIntent: 'configure',
        draft: {
          ...clearActivateFlags(state.draft),
          tariff: action.tariff,
          durationDays,
          explicitRenewal: action.explicitRenewal ?? false,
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
          activateModuleToday: {
            ...state.draft.activateModuleToday,
            [key]: nextOn ? state.draft.activateModuleToday[key] : false,
          },
        },
      };
    }
    case 'TOGGLE_ACTIVATE_MODULE_TODAY': {
      if (!state.draft) return state;

      const { module: key } = action;

      return {
        ...state,
        draft: {
          ...state.draft,
          activateModuleToday: {
            ...state.draft.activateModuleToday,
            [key]: !state.draft.activateModuleToday[key],
          },
        },
      };
    }
    case 'SET_SKU_PACK_QTY': {
      if (!state.draft) return state;

      const qty = nonNegativeQty(action.qty, MIN_OPTION_LINE_QTY);

      return {
        ...state,
        draft: {
          ...state.draft,
          skuPacks: { ...state.draft.skuPacks, [action.size]: qty },
        },
      };
    }
    case 'TOGGLE_ACTIVATE_SKU_TODAY': {
      if (!state.draft) return state;

      const { size } = action;

      return {
        ...state,
        draft: {
          ...state.draft,
          activateSkuPackToday: {
            ...state.draft.activateSkuPackToday,
            [size]: !state.draft.activateSkuPackToday[size],
          },
        },
      };
    }
    case 'SET_EXTRA_USERS': {
      if (!state.draft) return state;

      return {
        ...state,
        draft: { ...state.draft, extraUsers: nonNegativeQty(action.qty, MIN_OPTION_LINE_QTY) },
      };
    }
    case 'TOGGLE_ACTIVATE_EXTRA_USERS_TODAY': {
      if (!state.draft) return state;

      return {
        ...state,
        draft: {
          ...state.draft,
          activateExtraUsersToday: !state.draft.activateExtraUsersToday,
        },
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
