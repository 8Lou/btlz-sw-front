'use client';

import { useQuery } from '@tanstack/react-query';
import { billingFetch } from '@/shared/api/billing';
import type { WorkspaceSubscriptionStatusDto } from '../model/types';

export function useHasActiveSubscription(workspaceId: string | undefined) {
  return useQuery({
    queryKey: ['billing', 'workspace-subscription-status', workspaceId],
    enabled: Boolean(workspaceId),
    staleTime: 30_000,
    queryFn: async () => {
      const dto = await billingFetch<WorkspaceSubscriptionStatusDto>(
        `/workspace-status?workspace_id=${workspaceId as string}`,
      );

      return { hasAny: dto.hasAnyActiveSubscription };
    },
  });
}
