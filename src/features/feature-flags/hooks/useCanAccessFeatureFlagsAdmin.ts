'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';

export const useCanAccessFeatureFlagsAdmin = (): boolean => {
  const { isAuth, isLoading } = useAuth();
  const [canAccess, setCanAccess] = useState(false);

  useEffect(() => {
    if (isLoading || !isAuth) {
      setCanAccess(false);

      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      setCanAccess(false);

      return;
    }

    let cancelled = false;

    const checkAccess = async () => {
      try {
        const res = await fetch('/internal/feature-flags/admin-access', {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });

        if (!res.ok) {
          if (!cancelled) setCanAccess(false);

          return;
        }

        const data: { canAccess?: boolean } = await res.json();

        if (!cancelled) setCanAccess(Boolean(data.canAccess));
      } catch {
        if (!cancelled) setCanAccess(false);
      }
    };

    void checkAccess();

    return () => {
      cancelled = true;
    };
  }, [isAuth, isLoading]);

  return canAccess;
};
