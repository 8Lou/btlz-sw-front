import { getDefaultFlags } from '../model/registry';
import { getPageFlagKeyForPath } from './getFlagForPath';
import { resolveFlagValue } from './resolveFlagValue';

const FLAGS_CACHE_MS = 5_000;

let cachedFlags: { flags: Record<string, boolean>; at: number } | null = null;

const fetchFeatureFlags = async (origin: string): Promise<Record<string, boolean>> => {
  const now = Date.now();

  if (cachedFlags && now - cachedFlags.at < FLAGS_CACHE_MS) {
    return cachedFlags.flags;
  }

  try {
    const res = await fetch(`${origin}/internal/feature-flags`, { cache: 'no-store' });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const flags = (await res.json()) as Record<string, boolean>;
    const merged = { ...getDefaultFlags(), ...flags };

    cachedFlags = { flags: merged, at: now };

    return merged;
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
