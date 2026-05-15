'use client';

import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useFeatureFlagStore } from '../model/store';

const REFETCH_INTERVAL_MS = 60_000;

export const FeatureFlagLoader = () => {
  const { isLoading } = useAuth();
  const load = useFeatureFlagStore((s) => s.load);

  useEffect(() => {
    if (isLoading) return;

    const refetch = () => {
      if (document.visibilityState === 'visible') {
        void load();
      }
    };

    refetch();

    const intervalId = window.setInterval(refetch, REFETCH_INTERVAL_MS);

    document.addEventListener('visibilitychange', refetch);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', refetch);
    };
  }, [isLoading, load]);

  return null;
};
