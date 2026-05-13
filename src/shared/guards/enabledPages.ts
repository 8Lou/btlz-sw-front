import { isAllEnabled, isDevEnvironment, isProdEnvironment } from '@/shared/consts/environment';

export type PageFlagConfig = {
  enabled: boolean;
  devOnly?: boolean;
};

export type PageEnabled = boolean | ((workspaceId: number) => boolean) | PageFlagConfig;

const ALLOWED_WORKSPACE_IDS = (process.env.NEXT_PUBLIC_ALLOWED_WORKSPACE_IDS ?? '')
  .split(',')
  .map((s) => Number(s.trim()))
  .filter(Boolean);

function resolvePageEnabled(enabled: PageEnabled, workspaceId?: number): boolean {
  if (typeof enabled === 'function') {
    return workspaceId !== undefined ? enabled(workspaceId) : false;
  }

  if (typeof enabled === 'boolean') {
    return enabled;
  }

  if (!enabled.enabled) {
    return false;
  }

  if (enabled.devOnly && !isDevEnvironment) {
    return false;
  }

  return true;
}

export function isPageEnabled(
  enabledOrKey: keyof typeof ENABLED_PAGES | PageEnabled,
  workspaceId?: number,
): boolean {
  if (typeof enabledOrKey === 'string' && enabledOrKey in ENABLED_PAGES) {
    return resolvePageEnabled(ENABLED_PAGES[enabledOrKey], workspaceId);
  }

  return resolvePageEnabled(enabledOrKey as PageEnabled, workspaceId);
}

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
  tariffs: { enabled: true, devOnly: false },
} satisfies Record<string, PageEnabled>;
