import { FLAG_REGISTRY, type FeatureFlagKey } from '../model/registry';
import { isPageFlagDefinition } from '../model/types';
import { resolvePageEnabled } from './resolvePageEnabled';

export const resolveFlagValue = (
  flag: FeatureFlagKey,
  flags: Record<string, boolean>,
  workspaceId?: number,
): boolean => {
  const def = FLAG_REGISTRY[flag];
  const flagValue = flags[def.key] ?? def.defaultValue;

  if (isPageFlagDefinition(def)) {
    return resolvePageEnabled(def, flagValue, workspaceId);
  }

  return flagValue;
};
