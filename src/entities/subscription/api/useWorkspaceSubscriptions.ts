'use client';

import { useQuery } from '@tanstack/react-query';
import { billingFetch } from '@/shared/api/billing';
import type { Subscription } from '../model/types';

export function useWorkspaceSubscriptions() {
  return useQuery({
    queryKey: ['billing', 'subscriptions'],
    queryFn: () => billingFetch<Subscription[]>('/subscriptions'),
    staleTime: 1000 * 60 * 60,
  });
}
