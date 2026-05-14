import type { BillingCabinet } from '@/entities/cabinet';
import type { CabinetConfig, DurationDays, TariffKey } from '@/entities/tariff';

export interface TariffPageState {
  mode: 'view' | 'edit';
  activeCabinetSid: string;
  draft: CabinetConfig | null;
}

export type TariffPageAction =
  | { type: 'INIT'; cabinets: BillingCabinet[] }
  | { type: 'SET_ACTIVE_CABINET'; sid: string }
  | { type: 'ENTER_EDIT_MODE'; cabinet: BillingCabinet }
  | { type: 'EXIT_EDIT_MODE' }
  | { type: 'SET_TARIFF'; tariff: TariffKey }
  | { type: 'SET_DURATION'; durationDays: DurationDays };
