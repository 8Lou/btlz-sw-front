'use client';

import { useQuery } from '@tanstack/react-query';
import { billingFetch } from '@/shared/api/billing';
import type { PricingConfig } from '../model/types';

export function usePricingConfig() {
  return useQuery({
    queryKey: ['billing', 'pricing-config'],
    queryFn: () => billingFetch<PricingConfig>('/pricing-config'),
    staleTime: 1000 * 60 * 60,
  });
}
