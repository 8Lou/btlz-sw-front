import { type FeatureFlagKey } from '../model/registry';
import { resolveFlagValue } from '../lib/resolveFlagValue';
import { useFeatureFlagStore } from '../model/store';

export const useFeatureFlag = (flag: FeatureFlagKey, workspaceId?: number): boolean =>
  useFeatureFlagStore((s) => resolveFlagValue(flag, s.flags, workspaceId));
