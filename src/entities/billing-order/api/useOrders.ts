'use client';

import { useQuery } from '@tanstack/react-query';

import { listOrders } from './billing-order.api';
import type { OrdersListFilters } from '../model/types';

export function useOrders(filters: OrdersListFilters) {
  return useQuery({
    queryKey: ['billing', 'orders', filters],
    queryFn: () => listOrders(filters),
    staleTime: 1000 * 60,
  });
}
