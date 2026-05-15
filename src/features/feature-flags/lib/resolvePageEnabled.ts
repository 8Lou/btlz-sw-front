import { isPageEnabled } from '@/shared/guards/enabledPages';
import type { FeatureFlagDefinitionPage } from '../model/types';

export const resolvePageEnabled = (
  def: FeatureFlagDefinitionPage,
  flagValue: boolean,
  workspaceId?: number,
): boolean => {
  if (!flagValue) return false;

  return isPageEnabled(def.envGuard, workspaceId);
};
