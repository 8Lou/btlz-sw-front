import {
  matchesRoutePattern,
  PAGE_FLAG_KEYS,
  PAGE_FLAG_REGISTRY,
  type PageFeatureFlagKey,
} from '../model/registry';

export const getPageFlagKeyForPath = (pathname: string): PageFeatureFlagKey | null => {
  for (const flagKey of PAGE_FLAG_KEYS) {
    const def = PAGE_FLAG_REGISTRY[flagKey];

    if (matchesRoutePattern(pathname, def.routePattern)) {
      return flagKey;
    }
  }

  return null;
};
