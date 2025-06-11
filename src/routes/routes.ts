export const routes = {
    HOME: '/',
    DASHBOARD: '/dashboard',
    SALES_FUNNEL: '/dashboard/sales-funnel',
    UNIT: '/dashboard/unit',
    LOGIN: '/login',
    REGISTERATION: '/register',
    SETTINGS: 'settings',
    SPACE_SETTINGS: (slug: string) => `/dashboard/settings/${slug}`,
    SPACE_SALES_FUNNEL: (slug: string) => `/dashboard/sales-funnel/${slug}`,
    SPACE_UNIT: (slug: string) => `/dashboard/unit/${slug}`
}
