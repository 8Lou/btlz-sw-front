'use client';

import { type ReactNode } from 'react';
import { type FeatureFlagKey } from '../model/registry';
import { useFeatureFlag } from '../hooks/useFeatureFlag';

interface Props {
  flag: FeatureFlagKey;
  workspaceId?: number;
  children: ReactNode;
  fallback?: ReactNode;
}

export const FeatureGate = ({ flag, workspaceId, children, fallback = null }: Props) => {
  const enabled = useFeatureFlag(flag, workspaceId);

  return enabled ? <>{children}</> : <>{fallback}</>;
};
