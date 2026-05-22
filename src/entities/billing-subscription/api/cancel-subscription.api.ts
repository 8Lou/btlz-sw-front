import { billingFetch } from '@/shared/api/billing';

import type { CancelSubscriptionPayload } from '../model/types';

interface CancelSubscriptionResponse {
  ok: boolean;
}

export async function postCancelSubscription(
  payload: CancelSubscriptionPayload,
): Promise<CancelSubscriptionResponse> {
  return billingFetch<CancelSubscriptionResponse>('/subscriptions/cancel', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
