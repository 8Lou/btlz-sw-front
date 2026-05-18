'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createOrder } from './billing-order.api';

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['billing', 'orders'] });
    },
  });
}
