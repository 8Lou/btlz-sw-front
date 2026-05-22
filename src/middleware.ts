import { SUBSCRIPTION_GUARD_ROUTE_PREFIXES } from '@/features/billing-access';
import {
  isPageRouteAllowedForMiddleware,
  readFeatureFlagsForMiddleware,
} from '@/features/feature-flags/lib/readFeatureFlagsForMiddleware';
import { resolveBillingApiMockEnabled } from '@/features/feature-flags/lib/resolveBillingApiMockEnabled';
import { resolveTariffsEnabled } from '@/features/feature-flags/lib/resolveTariffsEnabled';
import { profileTariffEntryUrl, routes } from '@/routes/routes';
import { parseWorkspaceIdFromPathname } from '@/shared/utils/parseWorkspaceId';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

function pathnameHasSubscriptionGuard(pathname: string): boolean {
  return SUBSCRIPTION_GUARD_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

interface WorkspaceStatusPayload {
  hasAnyActiveSubscription?: boolean;
}

function workspaceStatusUrl(
  request: NextRequest,
  workspaceId: number,
  flags: Record<string, boolean>,
): string | null {
  if (resolveBillingApiMockEnabled(flags)) {
    const url = new URL('/api-mock/billing/workspace-status', request.url);

    url.searchParams.set('workspace_id', String(workspaceId));

    return url.toString();
  }

  const base = process.env.NEXT_PUBLIC_API_URL;

  if (!base) return null;

  return `${base.replace(/\/$/, '')}/billing/workspace-status?workspace_id=${workspaceId}`;
}

async function workspaceHasActiveSubscriptionFromApi(
  request: NextRequest,
  workspaceId: number,
  flags: Record<string, boolean>,
): Promise<boolean | null> {
  const url = workspaceStatusUrl(request, workspaceId, flags);

  if (!url) return null;

  try {
    const cookie = request.headers.get('cookie');
    const res = await fetch(url, {
      cache: 'no-store',
      headers: cookie ? { cookie } : undefined,
    });

    if (!res.ok) return null;

    const json = (await res.json()) as WorkspaceStatusPayload;

    if (typeof json.hasAnyActiveSubscription !== 'boolean') return null;

    return json.hasAnyActiveSubscription;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const workspaceId = parseWorkspaceIdFromPathname(pathname);

  if (await isPageRouteAllowedForMiddleware(request, pathname, workspaceId)) {
    const flags = await readFeatureFlagsForMiddleware(request);
    const tariffsEnabled = resolveTariffsEnabled(flags, workspaceId);

    if (
      tariffsEnabled &&
      workspaceId &&
      pathnameHasSubscriptionGuard(pathname) &&
      !resolveBillingApiMockEnabled(flags)
    ) {
      const active = await workspaceHasActiveSubscriptionFromApi(request, workspaceId, flags);

      if (active !== true) {
        return NextResponse.redirect(new URL(profileTariffEntryUrl(workspaceId), request.url));
      }
    }

    return NextResponse.next();
  }

  if (!workspaceId) {
    return NextResponse.redirect(new URL(routes.HOME, request.url));
  }

  return NextResponse.redirect(new URL(routes.SETTINGS(workspaceId.toString()), request.url));
}

// Keep in sync with PAGE_MIDDLEWARE_MATCHER in middleware-routes.ts (Next.js requires a static literal here).
export const config = {
  matcher: [
    '/rnp/:path*',
    '/checklist/:path*',
    '/checklist-summary/:path*',
    '/unit/:path*',
    '/promotions/:path*',
    '/oppiu/:path*',
    '/fin-report-sku/:path*',
    '/jam/:path*',
    '/stock/:path*',
    '/telegram-report/:path*',
    '/external-costs/:path*',
    '/entry-points/:path*',
    '/planning/:path*',
  ],
};
