import type { DurationDays, SkuPackSize, TariffKey } from '@/entities/tariff';

export type BillingOrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled';

export interface OrderLineItem {
  cabinetId: string;
  tariffKey: TariffKey;
  durationDays: DurationDays;
  modules: { gem: boolean; fin: boolean };
  skuPacks: Record<SkuPackSize, number>;
  extraUsers: number;
  base: number;
  modulesTotal: number;
  skuTotal: number;
  usersTotal: number;
  credit: number;
  subtotal: number;
}

export interface BillingOrder {
  id: string;
  workspaceId: string;
  status: BillingOrderStatus;
  paymentMethod: 'card' | 'invoice' | null;
  amountTotal: number;
  promocode: string | null;
  promoDiscount: number;
  lineItems: OrderLineItem[];
  cabinetIds: string[];
  legalEntityId: string | null;
  invoicePdfUrl: string | null;
  paymentUrl: string | null;
  paidAt: string | null;
  createdAt: string;
}
