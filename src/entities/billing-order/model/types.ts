import type { DurationDays, ModuleKey, SkuPackSize, TariffKey } from '@/entities/tariff';

export type BillingOrderStatus = 'pending' | 'pending_invoice' | 'paid' | 'failed' | 'expired';

export interface CreateOrderPayload {
  cabinet_id: string;
  tariff_key: TariffKey;
  duration_days: DurationDays;
  modules: Record<ModuleKey, boolean>;
  sku_packs: Record<SkuPackSize, number>;
  extra_users: number;
  payment_method: 'card' | 'invoice';
  promo_code?: string;
  legal_entity_id?: string;
}

export interface BillingOrder {
  id: string;
  workspace_id: string;
  cabinet_id: string;
  tariff_key: TariffKey;
  duration_days: DurationDays;
  modules: Record<ModuleKey, boolean>;
  sku_packs: Record<SkuPackSize, number>;
  extra_users: number;
  payment_method: 'card' | 'invoice';
  status: BillingOrderStatus;
  amount_rub: number;
  created_at: string;
  expires_at: string;
  payment_url?: string;
  legal_entity_id?: string;
}

export type OrdersPeriodFilter = '30' | '90' | 'all';

export interface OrdersListFilters {
  period: OrdersPeriodFilter;
  status: BillingOrderStatus | 'all';
}
