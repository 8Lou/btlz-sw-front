'use client';

import { useMemo } from 'react';
import type { ComponentType } from 'react';
import { buildSidebarHref } from '../config/sidebar-routes';
import { SIDEBAR_ICONS } from '../config/sidebar-icons';
import { PAGE_FLAG_KEYS, PAGE_FLAG_REGISTRY, type PageFeatureFlagKey } from '../model/registry';
import { resolveFlagValue } from '../lib/resolveFlagValue';
import { useFeatureFlagStore } from '../model/store';

export interface SidebarLinkItem {
  type: 'link';
  flagKey: PageFeatureFlagKey;
  label: string;
  href: string;
  icon: ComponentType<{ color: string }>;
  requiresWorkspace: boolean;
  enabled: boolean;
  order: number;
}

export interface SidebarPlanningItem {
  type: 'planning-group';
  flagKey: PageFeatureFlagKey;
  enabled: boolean;
  order: number;
}

export type SidebarNavItem = SidebarLinkItem | SidebarPlanningItem;

export const useSidebarNavigation = (workspaceId?: string): SidebarNavItem[] => {
  const flags = useFeatureFlagStore((s) => s.flags);
  const workspaceIdNum = workspaceId ? Number(workspaceId) : undefined;

  return useMemo(() => {
    const items: SidebarNavItem[] = [];

    for (const flagKey of PAGE_FLAG_KEYS) {
      const def = PAGE_FLAG_REGISTRY[flagKey];
      const enabled = resolveFlagValue(flagKey, flags, workspaceIdNum);
      const { sidebar } = def;

      switch (sidebar.variant) {
        case 'hidden':
          continue;
        case 'planning-group':
          items.push({
            type: 'planning-group',
            flagKey,
            enabled,
            order: sidebar.order,
          });
          continue;
        case 'link':
          items.push({
            type: 'link',
            flagKey,
            label: sidebar.label,
            href: buildSidebarHref(sidebar.routeKey, workspaceId),
            icon: SIDEBAR_ICONS[sidebar.iconId],
            requiresWorkspace: sidebar.requiresWorkspace,
            enabled,
            order: sidebar.order,
          });
          continue;
      }
    }

    return items.sort((a, b) => a.order - b.order);
  }, [flags, workspaceId, workspaceIdNum]);
};
