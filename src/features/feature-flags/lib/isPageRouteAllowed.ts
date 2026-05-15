import { getDefaultFlags } from '../model/registry';
import { getPageFlagKeyForPath } from './getFlagForPath';
import { resolveFlagValue } from './resolveFlagValue';

const fetchFeatureFlags = async (origin: string): Promise<Record<string, boolean>> => {
  try {
    const res = await fetch(`${origin}/internal/feature-flags`, { cache: 'no-store' });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const flags = (await res.json()) as Record<string, boolean>;

    return { ...getDefaultFlags(), ...flags };
  } catch {
    return getDefaultFlags();
  }
};

export const isPageRouteAllowed = async (
  pathname: string,
  origin: string,
  workspaceId?: number,
): Promise<boolean> => {
  const flagKey = getPageFlagKeyForPath(pathname);

  if (!flagKey) return true;

  const flags = await fetchFeatureFlags(origin);

  return resolveFlagValue(flagKey, flags, workspaceId);
};
