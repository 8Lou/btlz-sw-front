export const routes = {
    HOME: '/',
    DASHBOARD: '/dashboard',
    SALES_FUNNEL: '/sales-funnel',
    UNIT: '/unit',
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
    SETTINGS: '/settings',
    SPACE_SETTINGS: (slug: string) => `/dashboard/settings/${slug}`,
    SPACE_SALES_FUNNEL: (slug: string) => `/dashboard/sales-funnel/${slug}`,
    SPACE_UNIT: (slug: string) => `/dashboard/unit/${slug}`,
    SPACE_DISTRIBUTIONS: (slug: string) => `/dashboard/distributions/${slug}`,
} as const;
