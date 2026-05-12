export type SettingsTabParam = 'profile' | 'tokens' | 'roles' | 'tarrif' | 'tariff' | 'tax-rate';

export const routes = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  WELCOME: '/welcome',
  SETTINGS_BASE: '/settings',
  SETTINGS: (id: string) => `/settings/${id}`,
  SETTINGS_TAB: (id: string, tab: SettingsTabParam) => `/settings/${id}?tab=${tab}`,
  CHECKLIST: (id: string) => `/checklist/${id}`,
  UNIT: (id: string) => `/unit/${id}`,
  PROMOTIONS: (id: string) => `/promotions/${id}`,
  JAM: (id: string) => `/jam/${id}`,
  EXTERNAL_COSTS: (id: string) => `/external-costs/${id}`,
  RNP: (id: string) => `/rnp/${id}`,
  ENTRY_POINTS: (id: string) => `/entry-points/${id}`,
  PLANNING: (section: 'month' | 'season' | 'summary' | 'actions' | 'giveaways', id: string) =>
    `/planning/${section}/${id}`,
} as const;
