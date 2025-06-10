export const routes = {
    HOME: '/',
    DASHBOARD: '/dashboard',
    SALES_FUNNEL: '/dashboard/sales-funnel',
    UNIT: '/dashboard/unit',
    LOGIN: '/login',
    REGISTERATION: '/register',
    SETTINGS: 'settings',
    SPACE_SETTINGS: (spaceId: string) => `/dashboard/settings/${spaceId}`
}
