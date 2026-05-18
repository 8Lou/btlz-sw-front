import { billingFetch } from '@/shared/api/billing';

import type { BillingOrder, CreateOrderPayload } from '../model/types';

export async function createOrder(payload: CreateOrderPayload): Promise<BillingOrder> {
  return billingFetch<BillingOrder>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getOrderStatus(orderId: string): Promise<BillingOrder> {
  return billingFetch<BillingOrder>(`/orders/${encodeURIComponent(orderId)}/status`);
}

export async function confirmPaymentMock(
  orderId: string,
  outcome: 'success' | 'fail',
): Promise<{ ok: boolean }> {
  return billingFetch<{ ok: boolean }>(
    `/orders/${encodeURIComponent(orderId)}/confirm-payment`,
    {
      method: 'POST',
      body: JSON.stringify({ outcome }),
    },
  );
}
