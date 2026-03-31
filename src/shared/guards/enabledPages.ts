import { isDevEnvironment } from '@/shared/consts/environment';

export type PageEnabled = boolean | ((workspaceId: number) => boolean);

const UNIT_ALLOWED_WORKSPACE_IDS = (process.env.NEXT_PUBLIC_UNIT_ALLOWED_WORKSPACE_IDS ?? '')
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
  RNP: true,
  Checklist: isDevEnvironment,
  ConsolidatedChecklist: isDevEnvironment,
  Unit: (workspaceId: number) => UNIT_ALLOWED_WORKSPACE_IDS.includes(workspaceId),
  Promotions: isDevEnvironment,
  OPIU: isDevEnvironment,
  FinReportSKU: isDevEnvironment,
  Jam: isDevEnvironment,
  Stock: isDevEnvironment,
  TelegramReport: isDevEnvironment,
  ExternalCosts: isDevEnvironment,
  Planning: isDevEnvironment,
} satisfies Record<string, PageEnabled>;
