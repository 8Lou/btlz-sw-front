import { isPageRouteAllowed } from '@/features/feature-flags/lib/isPageRouteAllowed';
import { routes } from '@/routes/routes';
import { parseWorkspaceIdFromPathname } from '@/shared/utils/parseWorkspaceId';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const workspaceId = parseWorkspaceIdFromPathname(pathname);

  if (await isPageRouteAllowed(pathname, request.nextUrl.origin, workspaceId)) {
    return NextResponse.next();
  }

  if (!workspaceId) {
    return NextResponse.redirect(new URL(routes.HOME, request.url));
  }

  return NextResponse.redirect(new URL(routes.SETTINGS(workspaceId.toString()), request.url));
}

/** Синхронизировать с registry.routePattern и lib/middleware-routes.ts */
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
