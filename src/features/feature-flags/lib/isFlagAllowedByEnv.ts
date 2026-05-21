import { isPageEnabled } from '@/shared/guards/enabledPages';
import type { FeatureFlagDefinition } from '../model/types';

export const isFlagAllowedByEnv = (def: FeatureFlagDefinition, workspaceId?: number): boolean => {
  if (def.category === 'page') {
    return isPageEnabled(def.envGuard, workspaceId);
  }

  if (def.envGuard !== undefined) {
    return isPageEnabled(def.envGuard, workspaceId);
  }

  return true;
};
