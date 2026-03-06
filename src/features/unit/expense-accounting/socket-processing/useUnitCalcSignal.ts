'use client';

import { useEffect } from 'react';
import { BASE_URL } from '@/api/api';
import { useUnitSocketStore } from './useUnitSocketStore';
import { useAuth } from '@/contexts/AuthContext';

export const useUnitCalcSignal = (clientIds: number[]) => {
  const { connect, disconnect, isConnected, statuses } = useUnitSocketStore();
  const { isAuth } = useAuth();

  const clientIdsKey = clientIds.join(',');

  useEffect(() => {
    if (!isAuth) {
      disconnect();
      return;
    }

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    if (clientIdsKey && token) {
      const parsedIds = clientIdsKey.split(',').map(Number);
      connect(BASE_URL, token, parsedIds);
    }
  }, [isAuth, clientIdsKey, connect, disconnect]);

  return { isConnected, statuses };
};
