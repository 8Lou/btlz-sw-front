'use client';

import { useQuery } from '@tanstack/react-query';

import { getOrderStatus } from './billing-order.api';

const ORDER_STATUS_POLL_MS = 2000;

export function useOrderStatus(orderId: string | undefined) {
  return useQuery({
    queryKey: ['billing', 'orders', orderId, 'status'],
    queryFn: () => getOrderStatus(orderId as string),
    enabled: Boolean(orderId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;

      if (status === undefined) return ORDER_STATUS_POLL_MS;

      if (status === 'pending') return ORDER_STATUS_POLL_MS;

      return false;
    },
  });
}
