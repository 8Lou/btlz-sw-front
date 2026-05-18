import { getPageFlagKeyForPath } from './getFlagForPath';
import { resolveFlagValue } from './resolveFlagValue';
import { readFeatureFlags } from './storage.server';

export const isPageRouteAllowed = (pathname: string, workspaceId?: number): boolean => {
  const flagKey = getPageFlagKeyForPath(pathname);

  if (!flagKey) return true;

  const flags = readFeatureFlags();

  return resolveFlagValue(flagKey, flags, workspaceId);
};
