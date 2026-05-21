import { FLAG_REGISTRY, type FeatureFlagKey } from '../model/registry';
import { isFlagAllowedByEnv } from './isFlagAllowedByEnv';

export const resolveFlagValue = (
  flag: FeatureFlagKey,
  flags: Record<string, boolean>,
  workspaceId?: number,
): boolean => {
  const def = FLAG_REGISTRY[flag];
  const flagValue = flags[def.key] ?? def.defaultValue;

  if (!flagValue) return false;

  return isFlagAllowedByEnv(def, workspaceId);
};
