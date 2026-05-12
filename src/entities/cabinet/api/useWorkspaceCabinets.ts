'use client';

import { useQuery } from '@tanstack/react-query';
import { billingFetch } from '@/shared/api/billing';
import type { BillingCabinet } from '../model/types';

export function useWorkspaceCabinets() {
  return useQuery({
    queryKey: ['billing', 'cabinets'],
    queryFn: () => billingFetch<BillingCabinet[]>('/cabinets'),
    staleTime: 1000 * 60 * 60,
  });
}
