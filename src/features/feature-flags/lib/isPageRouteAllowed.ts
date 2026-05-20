import { getPageFlagKeyForPath } from './getFlagForPath';
import { resolveFlagValue } from './resolveFlagValue';

export const evaluatePageRouteAllowed = (
  pathname: string,
  flags: Record<string, boolean>,
  workspaceId?: number,
): boolean => {
  const flagKey = getPageFlagKeyForPath(pathname);

  if (!flagKey) return true;

  return resolveFlagValue(flagKey, flags, workspaceId);
};
