import { routes } from '@/routes/routes';

export const getRoute = (
  route: (id: string) => string,
  workspaceId?: string | number | null,
): string => workspaceId ? route(String(workspaceId)) : routes.SETTINGS_BASE;
