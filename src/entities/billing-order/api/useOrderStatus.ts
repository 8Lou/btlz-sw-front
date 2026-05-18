'use client';

import { useQuery } from '@tanstack/react-query';

import { getOrderStatus } from './billing-order.api';

const ORDER_STATUS_POLL_MS = 2000;

export function useOrderStatus(orderId: string | undefined) {
  return useQuery({
    queryKey: ['billing', 'orders', orderId, 'status'],
    queryFn: () => getOrderStatus(orderId as string),
    enabled: Boolean(orderId),
    refetchInterval: ORDER_STATUS_POLL_MS,
  });
}
