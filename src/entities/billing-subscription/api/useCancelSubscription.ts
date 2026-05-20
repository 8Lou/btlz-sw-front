'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CancelSubscriptionPayload } from '../model/types';
import { postCancelSubscription } from './cancel-subscription.api';

export function useCancelSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CancelSubscriptionPayload) => postCancelSubscription(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['billing', 'cabinets'] });
    },
  });
}
