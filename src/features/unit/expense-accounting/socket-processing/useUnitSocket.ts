'use client';

import { useEffect } from 'react';
import { useUnitSocketStore } from './useUnitSocketStore';

export const useUnitSocket = (
  workspaceId: number | undefined,
  apiUrl: string,
  token: string | undefined,
) => {
  const {
    connect,
    isConnected,
    queueStatus,
    activeLocks,
    getQueueStatus,
    getActiveLocks,
  } = useUnitSocketStore();

  useEffect(() => {
    if (!workspaceId || !token || !apiUrl) return;

    connect(apiUrl, token, [workspaceId]);
    getQueueStatus(workspaceId);
    getActiveLocks(workspaceId);
  }, [workspaceId, apiUrl, token, connect, getQueueStatus, getActiveLocks]);

  return { isConnected, queueStatus, activeLocks };
};
