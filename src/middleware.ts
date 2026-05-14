import { routes } from '@/routes/routes';
import { ENABLED_PAGES, isPageEnabled } from '@/shared/guards/enabledPages';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const PROTECTED_ROUTES: Record<keyof typeof ENABLED_PAGES, string[]> = {
  RNP: ['/rnp/:path*'],
  Checklist: ['/checklist/:path*'],
  ConsolidatedChecklist: ['/checklist-summary/:path*'],
  Unit: ['/unit/:path*'],
  Promotions: ['/promotions/:path*'],
  OPIU: ['/oppiu/:path*'],
  FinReportSKU: ['/fin-report-sku/:path*'],
  Jam: ['/jam/:path*'],
  Stock: ['/stock/:path*'],
  TelegramReport: ['/telegram-report/:path*'],
  ExternalCosts: ['/external-costs/:path*'],
  EntryPoints: ['/entry-points/:path*'],
  Planning: ['/planning/:path*'],
  tariffs: [],
} as const;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const workspaceIdSegment = pathname.split('/').find((segment) => /^\d+$/.test(segment));
  const workspaceId = workspaceIdSegment ? Number(workspaceIdSegment) : undefined;

  for (const [pageName, patterns] of Object.entries(PROTECTED_ROUTES)) {
    if (!isPageEnabled(ENABLED_PAGES[pageName as keyof typeof ENABLED_PAGES], workspaceId)) {
      for (const pattern of patterns) {
        const matcher = new RegExp(`^${pattern.replace(/\/:path\*$/, '/.*')}$`);

        if (matcher.test(pathname)) {
          if (!workspaceId) return NextResponse.redirect(new URL(routes.HOME, request.url));

          return NextResponse.redirect(
            new URL(routes.SETTINGS(workspaceId.toString()), request.url),
          );
        }
      }
    }
  }

  return NextResponse.next();
}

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
