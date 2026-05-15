/** Статический matcher для middleware (Next.js требует литерал, без .map). Синхронизировать с registry.routePattern. */
export const PAGE_MIDDLEWARE_MATCHER = [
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
] as const;
