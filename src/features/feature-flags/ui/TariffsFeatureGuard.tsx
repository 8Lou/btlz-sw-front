'use client';

import { type ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { routes } from '@/routes/routes';
import { useTariffsEnabled } from '../hooks/useTariffsEnabled';
import { useFeatureFlagStore } from '../model/store';

interface Props {
  workspaceId?: string;
  children: ReactNode;
}

export const TariffsFeatureGuard = ({ workspaceId, children }: Props) => {
  const router = useRouter();
  const isLoaded = useFeatureFlagStore((s) => s.isLoaded);
  const workspaceIdNum =
    workspaceId !== undefined && workspaceId !== '' ? Number(workspaceId) : undefined;
  const tariffsEnabled = useTariffsEnabled(
    workspaceIdNum !== undefined && Number.isFinite(workspaceIdNum) ? workspaceIdNum : undefined,
  );

  useEffect(() => {
    if (!isLoaded || tariffsEnabled) return;

    if (workspaceId) {
      router.replace(routes.SETTINGS_TAB(workspaceId, 'profile'));
    } else {
      router.replace(routes.HOME);
    }
  }, [isLoaded, tariffsEnabled, workspaceId, router]);

  if (!isLoaded || !tariffsEnabled) return null;

  return <>{children}</>;
};
