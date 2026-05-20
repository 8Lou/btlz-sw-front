import { SUBSCRIPTION_PAYWALL_REASON } from '@/shared/config/subscriptionPaywall';

export type SettingsTabParam = 'profile' | 'tokens' | 'roles' | 'tarrif' | 'tariff' | 'tax-rate';

export function profileTariffEntryUrl(workspaceId: string | number): string {
  const q = new URLSearchParams({
    wid: String(workspaceId),
    reason: SUBSCRIPTION_PAYWALL_REASON,
  });

  return `/profile/tariff?${q.toString()}`;
}

export function workspaceTariffPaywallUrl(workspaceId: string | number): string {
  const q = new URLSearchParams({
    tab: 'tariff',
    reason: SUBSCRIPTION_PAYWALL_REASON,
  });

  return `/settings/${workspaceId}?${q.toString()}`;
}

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
  PROFILE_TARIFF_SUCCESS: (orderId: string, workspaceId?: string) => {
    const q = new URLSearchParams({ orderId });

    if (workspaceId) q.set('wid', workspaceId);

    return `/profile/tariff/success?${q.toString()}`;
  },
  PROFILE_TARIFF_CANCEL: (orderId?: string, workspaceId?: string) => {
    const q = new URLSearchParams();

    if (orderId) q.set('orderId', orderId);

    if (workspaceId) q.set('wid', workspaceId);

    const qs = q.toString();

    return qs ? `/profile/tariff/cancel?${qs}` : '/profile/tariff/cancel';
  },
} as const;

export function profileTariffReturnHref(wid: string | null): string {
  if (wid === null || wid === '') return routes.SETTINGS_BASE;

  return routes.SETTINGS_TAB(wid, 'tariff');
}
