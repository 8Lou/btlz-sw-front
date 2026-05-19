import { isPageRouteAllowed } from '@/features/feature-flags/lib/isPageRouteAllowed';
import { profileTariffEntryUrl, routes } from '@/routes/routes';
import { parseWorkspaceIdFromPathname } from '@/shared/utils/parseWorkspaceId';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const SUBSCRIPTION_GUARD_PREFIXES = ['/planning/', '/unit/', '/abc/'] as const;

function pathnameHasSubscriptionGuard(pathname: string): boolean {
  return SUBSCRIPTION_GUARD_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

interface WorkspaceStatusPayload {
  hasAnyActiveSubscription?: boolean;
}

async function workspaceHasActiveSubscriptionFromApi(
  request: NextRequest,
  workspaceId: number,
): Promise<boolean | null> {
  const base = process.env.NEXT_PUBLIC_API_URL;

  if (!base) return null;

  const url = `${base.replace(/\/$/, '')}/billing/workspace-status?workspace_id=${workspaceId}`;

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

  if (isPageRouteAllowed(pathname, workspaceId)) {
    if (
      workspaceId &&
      pathnameHasSubscriptionGuard(pathname) &&
      process.env.NEXT_PUBLIC_USE_BILLING_API_MOCK !== 'true'
    ) {
      const active = await workspaceHasActiveSubscriptionFromApi(request, workspaceId);

      if (active === false) {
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

export const config = {
  runtime: 'nodejs',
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
    '/abc/:path*',
  ],
};
