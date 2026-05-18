import {
  matchesRoutePattern,
  PAGE_FLAG_KEYS,
  PAGE_FLAG_REGISTRY,
  type PageFeatureFlagKey,
} from '../model/registry';

export const getPageFlagKeyForPath = (pathname: string): PageFeatureFlagKey | null => {
  let bestKey: PageFeatureFlagKey | null = null;
  let bestLen = -1;

  for (const flagKey of PAGE_FLAG_KEYS) {
    const def = PAGE_FLAG_REGISTRY[flagKey];

    if (!matchesRoutePattern(pathname, def.routePattern)) continue;

    if (def.routePattern.length > bestLen) {
      bestKey = flagKey;
      bestLen = def.routePattern.length;
    }
  }

  return bestKey;
};
