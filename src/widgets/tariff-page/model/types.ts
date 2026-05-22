import type { PromoCode } from '@/entities/billing-promo';
import type { BillingCabinet } from '@/entities/cabinet';
import type {
  CabinetConfig,
  DurationDays,
  ModuleKey,
  SkuPackSize,
  TariffKey,
} from '@/entities/tariff';

import type { TariffEditIntent } from '../lib/editModeSubscription';

export interface TariffPageState {
  mode: 'view' | 'edit';
  activeCabinetSid: string;
  draft: CabinetConfig | null;
  appliedPromo: PromoCode | null;
  editIntent: TariffEditIntent;
}

export type TariffPageAction =
  | { type: 'INIT'; cabinets: BillingCabinet[] }
  | { type: 'SET_ACTIVE_CABINET'; sid: string }
  | { type: 'ENTER_EDIT_MODE'; cabinet: BillingCabinet }
  | { type: 'ENTER_DOKUPKA_MODE'; cabinet: BillingCabinet }
  | { type: 'EXIT_EDIT_MODE' }
  | { type: 'SET_TARIFF'; tariff: TariffKey; explicitRenewal?: boolean }
  | { type: 'SET_DURATION'; durationDays: DurationDays }
  | { type: 'TOGGLE_MODULE'; module: ModuleKey }
  | { type: 'TOGGLE_ACTIVATE_MODULE_TODAY'; module: ModuleKey }
  | { type: 'SET_SKU_PACK_QTY'; size: SkuPackSize; qty: number }
  | { type: 'TOGGLE_ACTIVATE_SKU_TODAY'; size: SkuPackSize }
  | { type: 'SET_EXTRA_USERS'; qty: number }
  | { type: 'TOGGLE_ACTIVATE_EXTRA_USERS_TODAY' }
  | { type: 'SET_APPLIED_PROMO'; promo: PromoCode }
  | { type: 'CLEAR_PROMO' };
