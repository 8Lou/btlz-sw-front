import { routes } from '@/routes/routes';

export const getSettingsRoute = (workspaceId?: string | number | null): string => {
  return workspaceId ? routes.SETTINGS(String(workspaceId)) : routes.SETTINGS_BASE;
};

