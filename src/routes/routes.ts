export const routes = {
    HOME: '/',
    DASHBOARD: '/dashboard',
    SALES_FUNNEL: '/dashboard/sales-funnel',
    UNIT: '/dashboard/unit',
    LOGIN: '/login',
    REGISTERATION: '/registration',
    RESET_PASSWORD: '/reset-password',
    SETTINGS: 'settings',
    SPACE_SETTINGS: (spaceId: string) => `/dashboard/settings/${spaceId}`
}
