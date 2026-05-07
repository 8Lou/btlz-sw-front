import { isAllEnabled, isDevEnvironment, isProdEnvironment } from '@/shared/consts/environment';

export type PageEnabled = boolean | ((workspaceId: number) => boolean);

const ALLOWED_WORKSPACE_IDS = (process.env.NEXT_PUBLIC_ALLOWED_WORKSPACE_IDS ?? '')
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
  Checklist: (workspaceId: number) =>
    !isProdEnvironment || ALLOWED_WORKSPACE_IDS.includes(workspaceId),
  ConsolidatedChecklist: isDevEnvironment,
  Unit: isAllEnabled,
  Promotions: (workspaceId: number) =>
    !isProdEnvironment || ALLOWED_WORKSPACE_IDS.includes(workspaceId),
  OPIU: isDevEnvironment,
  FinReportSKU: isDevEnvironment,
  Jam: (workspaceId: number) => !isProdEnvironment || ALLOWED_WORKSPACE_IDS.includes(workspaceId),
  Stock: isDevEnvironment,
  TelegramReport: isDevEnvironment,
  ExternalCosts: (workspaceId: number) =>
    !isProdEnvironment || ALLOWED_WORKSPACE_IDS.includes(workspaceId),
  EntryPoints: isDevEnvironment,
  Planning: isAllEnabled,
} satisfies Record<string, PageEnabled>;
