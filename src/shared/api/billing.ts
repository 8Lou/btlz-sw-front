import { apiJson } from '@/api/client';
import { BILLING_API_BASE } from '@/shared/config/billing';

export async function billingFetch<T>(path: string): Promise<T> {
  return apiJson<T>(`${BILLING_API_BASE}${path}`);
}
