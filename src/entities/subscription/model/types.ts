import type { DurationDays, SkuPackSize, TariffKey } from '@/entities/tariff';

export type SubscriptionStatus = 'active' | 'expired' | 'cancelled';

export interface Subscription {
  id: string;
  cabinet_id: string;
  workspace_id: string;
  tariff_key: TariffKey;
  status: SubscriptionStatus;
  starts_at: string;
  expires_at: string;
  duration_days: DurationDays;
  modules: { gem: boolean; fin: boolean };
  sku_packs: Record<SkuPackSize, number>;
  extra_users: number;
  recurrent_enabled: boolean;
  recurrent_card_id: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  created_at: string;
}
