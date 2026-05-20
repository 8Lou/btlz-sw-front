import type { DurationDays, SkuPackSize, TariffKey } from '@/entities/tariff';

export type ActiveSubscriptionStatus = 'active' | 'expired' | 'cancelled';

export interface ActiveSubscription {
  id: string;
  tariff: TariffKey;
  status: ActiveSubscriptionStatus;
  expires_at: string;
  durationDays: DurationDays;
  modules: { gem: boolean; fin: boolean };
  sku_packs: Record<SkuPackSize, number>;
  extra_users: number;
  recurrent_enabled: boolean;
  cancelled_at: string | null;
}

export interface BillingCabinet {
  id: string;
  sid: string;
  name: string;
  revenue90d: number;
  activeSubscription: ActiveSubscription | null;
}
