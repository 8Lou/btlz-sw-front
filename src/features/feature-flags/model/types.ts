import type { PageEnabled } from '@/shared/guards/enabledPages';

export type FeatureFlagCategory = 'page' | 'feature';

export type SidebarIconId =
  | 'rnp'
  | 'checklist'
  | 'unit'
  | 'promotions'
  | 'opiu'
  | 'fin-report-sku'
  | 'jam'
  | 'stock'
  | 'telegram-report'
  | 'external-costs'
  | 'entry-points'
  | 'planning';

export type SidebarRouteKey =
  | 'RNP'
  | 'CHECKLIST'
  | 'UNIT'
  | 'PROMOTIONS'
  | 'JAM'
  | 'EXTERNAL_COSTS'
  | 'ENTRY_POINTS';

interface FeatureFlagDefinitionBase {
  key: string;
  label: string;
  description: string;
  defaultValue: boolean;
  /** Ссылка на задачу (Jira и т.п.) — для lifecycle флагов */
  ticket?: string;
}

export interface FeatureFlagDefinitionFeature extends FeatureFlagDefinitionBase {
  category: 'feature';
}

export interface PageSidebarLinkConfig {
  variant: 'link';
  label: string;
  order: number;
  iconId: SidebarIconId;
  routeKey: SidebarRouteKey | null;
  requiresWorkspace: boolean;
}

export interface PageSidebarPlanningConfig {
  variant: 'planning-group';
  order: number;
}

export interface PageSidebarHiddenConfig {
  variant: 'hidden';
}

export interface FeatureFlagDefinitionPage extends FeatureFlagDefinitionBase {
  category: 'page';
  routePattern: string;
  /** Статический guard: prod/dev, allowlist workspace — не меняется через админку. */
  envGuard: PageEnabled;
  sidebar: PageSidebarLinkConfig | PageSidebarPlanningConfig | PageSidebarHiddenConfig;
}

export type FeatureFlagDefinition = FeatureFlagDefinitionFeature | FeatureFlagDefinitionPage;

export const isPageFlagDefinition = (
  def: FeatureFlagDefinition,
): def is FeatureFlagDefinitionPage => def.category === 'page';
