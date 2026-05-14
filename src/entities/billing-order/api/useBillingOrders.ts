'use client';

import { useQuery } from '@tanstack/react-query';
import { billingFetch } from '@/shared/api/billing';
import type { BillingOrder } from '../model/types';

export function useBillingOrders(params?: { year?: number }) {
  const year = params?.year;
  const qs = year !== undefined ? `?year=${encodeURIComponent(String(year))}` : '';

  return useQuery({
    queryKey: ['billing', 'orders', { year }],
    queryFn: () => billingFetch<BillingOrder[]>(`/orders${qs}`),
    staleTime: 1000 * 60 * 60,
  });
}
