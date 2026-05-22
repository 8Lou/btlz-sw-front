import { billingFetch, getBillingApiBase } from '@/shared/api/billing';

import type { BillingOrder, CreateOrderPayload, OrdersListFilters } from '../model/types';

export async function createOrder(payload: CreateOrderPayload): Promise<BillingOrder> {
  return billingFetch<BillingOrder>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getOrderStatus(orderId: string): Promise<BillingOrder> {
  return billingFetch<BillingOrder>(`/orders/${encodeURIComponent(orderId)}/status`);
}

export async function listOrders(filters: OrdersListFilters): Promise<BillingOrder[]> {
  const qs = new URLSearchParams();

  if (filters.period !== 'all') {
    qs.set('period', filters.period);
  }

  if (filters.status !== 'all') {
    qs.set('status', filters.status);
  }

  const suffix = qs.size > 0 ? `?${qs.toString()}` : '';

  return billingFetch<BillingOrder[]>(`/orders${suffix}`);
}

export function getOrderPdfUrl(orderId: string): string {
  return `${getBillingApiBase()}/orders/${encodeURIComponent(orderId)}/pdf`;
}

export async function confirmPaymentMock(
  orderId: string,
  outcome: 'success' | 'fail',
): Promise<{ ok: boolean }> {
  return billingFetch<{ ok: boolean }>(`/orders/${encodeURIComponent(orderId)}/confirm-payment`, {
    method: 'POST',
    body: JSON.stringify({ outcome }),
  });
}
