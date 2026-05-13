'use client';

import { useEffect, useMemo } from 'react';
import { BASE_URL } from '@/api/api';
import { useUnitSocketStore } from './useUnitSocketStore';
import { useAuth } from '@/contexts/AuthContext';
import type { UnitCalcError, UnitStatus } from './types';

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

  const errors = useMemo((): UnitCalcError[] => {
    const list: UnitCalcError[] = [];

    Object.values(statuses).forEach((s) => {
      if (s.errors?.length) list.push(...s.errors);
    });

    return list;
  }, [statuses]);

  const isCalculating = useMemo(
    () => Object.values(statuses).some((s) => s.status === 'processing'),
    [statuses],
  );

  const getStatus = (clientId: number, nmId: number): UnitStatus | undefined =>
    statuses[`${clientId}-${nmId}`];

  const lastPayloadByKey = useMemo(() => {
    const map: Record<string, Record<string, unknown>> = {};

    Object.entries(statuses).forEach(([key, statusValue]) => {
      if (statusValue.unitData && statusValue.status === 'done')
        map[key] = statusValue.unitData as Record<string, unknown>;
    });

    return map;
  }, [statuses]);

  return {
    isConnected,
    statuses,
    errors,
    isCalculating,
    getStatus,
    lastPayloadByKey,
  };
};
