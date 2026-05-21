'use client';

import type { Dispatch } from 'react';
import { useEffect, useMemo, useReducer } from 'react';
import type { BillingCabinet } from '@/entities/cabinet';
import type { CabinetConfig } from '@/entities/tariff';

import { tariffPageInitialState, tariffPageReducer } from './reducer';
import type { TariffEditIntent } from '../lib/editModeSubscription';
import type { TariffPageAction, TariffPageState } from './types';

const noCabinets: BillingCabinet[] = [];

export function useTariffPageState(cabinets: BillingCabinet[] | undefined): {
  state: TariffPageState;
  dispatch: Dispatch<TariffPageAction>;
  activeCabinet: BillingCabinet | undefined;
  draft: CabinetConfig | null;
  editIntent: TariffEditIntent;
} {
  const [state, dispatch] = useReducer(tariffPageReducer, tariffPageInitialState);
  const list = cabinets ?? noCabinets;

  useEffect(() => {
    dispatch({ type: 'INIT', cabinets: list });
  }, [list]);

  const activeCabinet = useMemo(() => {
    if (!list.length) return undefined;

    return list.find((c) => c.sid === state.activeCabinetSid) ?? list[0];
  }, [list, state.activeCabinetSid]);

  return {
    state,
    dispatch,
    activeCabinet,
    draft: state.draft,
    editIntent: state.editIntent,
  };
}
