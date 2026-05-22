import { getBaselineFlags } from './baselineFlags';
import { evaluatePageRouteAllowed } from './isPageRouteAllowed';
import type { NextRequest } from 'next/server';

const CACHE_TTL_MS = 10_000;

let cachedFlags: Record<string, boolean> | null = null;
let cachedAt = 0;

export const readFeatureFlagsForMiddleware = async (
  request: NextRequest,
): Promise<Record<string, boolean>> => {
  if (cachedFlags && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedFlags;
  }

  const defaults = getBaselineFlags();

  try {
    const url = new URL('/internal/feature-flags', request.url);
    const res = await fetch(url, { cache: 'no-store' });

    if (res.ok) {
      const json = (await res.json()) as Record<string, boolean>;

      cachedFlags = { ...defaults, ...json };
      cachedAt = Date.now();

      return cachedFlags;
    }
  } catch {
    /* use defaults */
  }

  return getBaselineFlags();
};

export const isPageRouteAllowedForMiddleware = async (
  request: NextRequest,
  pathname: string,
  workspaceId?: number,
): Promise<boolean> => {
  const flags = await readFeatureFlagsForMiddleware(request);

  return evaluatePageRouteAllowed(pathname, flags, workspaceId);
};
