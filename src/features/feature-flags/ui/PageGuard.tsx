'use client';

import { type ReactNode, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { routes } from '@/routes/routes';
import { parseWorkspaceIdFromPathname } from '@/shared/utils/parseWorkspaceId';
import { getPageFlagKeyForPath } from '../lib/getFlagForPath';
import { useFeatureFlagStore } from '../model/store';
import { useFeatureFlag } from '../hooks/useFeatureFlag';

interface Props {
  children: ReactNode;
}

const GuardedContent = ({
  flagKey,
  workspaceId,
  children,
}: {
  flagKey: NonNullable<ReturnType<typeof getPageFlagKeyForPath>>;
  workspaceId?: number;
  children: ReactNode;
}) => {
  const router = useRouter();
  const enabled = useFeatureFlag(flagKey, workspaceId);

  useEffect(() => {
    if (!enabled) {
      router.replace(
        workspaceId !== undefined ? routes.SETTINGS(String(workspaceId)) : routes.HOME,
      );
    }
  }, [enabled, router, workspaceId]);

  if (!enabled) return null;

  return <>{children}</>;
};

export const PageGuard = ({ children }: Props) => {
  const pathname = usePathname();
  const isLoaded = useFeatureFlagStore((s) => s.isLoaded);

  if (!pathname) return null;

  const flagKey = getPageFlagKeyForPath(pathname);

  if (!flagKey) return <>{children}</>;

  if (!isLoaded) return null;

  const workspaceId = parseWorkspaceIdFromPathname(pathname);

  return (
    <GuardedContent flagKey={flagKey} workspaceId={workspaceId}>
      {children}
    </GuardedContent>
  );
};
