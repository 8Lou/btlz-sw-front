import { routes } from '@/routes/routes';

export const getRoute = (workspaceId?: string | number | null): string => {
  return workspaceId ? routes.RNP(String(workspaceId)) : routes.SETTINGS_BASE;
};

