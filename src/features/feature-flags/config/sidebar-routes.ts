import { routes } from '@/routes/routes';
import { getRoute } from '@/shared/utils/getRoute';
import type { SidebarRouteKey } from '../model/types';

const ROUTE_BUILDERS: Record<SidebarRouteKey, (id: string) => string> = {
  RNP: routes.RNP,
  CHECKLIST: routes.CHECKLIST,
  UNIT: routes.UNIT,
  PROMOTIONS: routes.PROMOTIONS,
  JAM: routes.JAM,
  EXTERNAL_COSTS: routes.EXTERNAL_COSTS,
  ENTRY_POINTS: routes.ENTRY_POINTS,
};

export const buildSidebarHref = (
  routeKey: SidebarRouteKey | null,
  workspaceId?: string,
): string => {
  if (!routeKey) return '';

  return getRoute(ROUTE_BUILDERS[routeKey], workspaceId);
};
