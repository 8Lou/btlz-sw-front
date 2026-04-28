import { isAllEnabled, isDevEnvironment, isTestEnabled } from '@/shared/consts/environment';

export type PageEnabled = boolean | ((workspaceId: number) => boolean);

const UNIT_ALLOWED_WORKSPACE_IDS = (process.env.NEXT_PUBLIC_UNIT_ALLOWED_WORKSPACE_IDS ?? '')
  .split(',')
  .map((s) => Number(s.trim()))
  .filter(Boolean);

const PLAN_ALLOWED_WORKSPACE_IDS = (process.env.NEXT_PUBLIC_PLAN_ALLOWED_WORKSPACE_IDS ?? '')
  .split(',')
  .map((s) => Number(s.trim()))
  .filter(Boolean);

export const isPageEnabled = (enabled: PageEnabled, workspaceId?: number): boolean => {
  if (typeof enabled === 'function') {
    return workspaceId !== undefined ? enabled(workspaceId) : false;
  }
  return enabled;
};

export const ENABLED_PAGES = {
  RNP: isAllEnabled,
  Checklist: isDevEnvironment,
  ConsolidatedChecklist: isDevEnvironment,
  Unit: (workspaceId: number) => UNIT_ALLOWED_WORKSPACE_IDS.includes(workspaceId),
  Promotions: isTestEnabled,
  OPIU: isDevEnvironment,
  FinReportSKU: isDevEnvironment,
  Jam: isDevEnvironment,
  Stock: isDevEnvironment,
  TelegramReport: isDevEnvironment,
  ExternalCosts: isTestEnabled,
  Planning: (workspaceId: number) => PLAN_ALLOWED_WORKSPACE_IDS.includes(workspaceId),
} satisfies Record<string, PageEnabled>;
