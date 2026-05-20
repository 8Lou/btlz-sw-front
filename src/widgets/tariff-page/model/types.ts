import type { PromoCode } from '@/entities/billing-promo';
import type { BillingCabinet } from '@/entities/cabinet';
import type { CabinetConfig, DurationDays, ModuleKey, SkuPackSize, TariffKey } from '@/entities/tariff';

export interface TariffPageState {
  mode: 'view' | 'edit';
  activeCabinetSid: string;
  draft: CabinetConfig | null;
  appliedPromo: PromoCode | null;
}

export type TariffPageAction =
  | { type: 'INIT'; cabinets: BillingCabinet[] }
  | { type: 'SET_ACTIVE_CABINET'; sid: string }
  | { type: 'ENTER_EDIT_MODE'; cabinet: BillingCabinet }
  | { type: 'EXIT_EDIT_MODE' }
  | { type: 'SET_TARIFF'; tariff: TariffKey }
  | { type: 'SET_DURATION'; durationDays: DurationDays }
  | { type: 'TOGGLE_MODULE'; module: ModuleKey }
  | { type: 'SET_SKU_PACK_QTY'; size: SkuPackSize; qty: number }
  | { type: 'SET_EXTRA_USERS'; qty: number }
  | { type: 'SET_APPLIED_PROMO'; promo: PromoCode }
  | { type: 'CLEAR_PROMO' };
