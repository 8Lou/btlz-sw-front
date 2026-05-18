import { isAllEnabled, isDevEnvironment, isProdEnvironment } from '@/shared/consts/environment';
import type { PageEnabled } from '@/shared/guards/enabledPages';

const ALLOWED_WORKSPACE_IDS = (process.env.NEXT_PUBLIC_ALLOWED_WORKSPACE_IDS ?? '')
  .split(',')
  .map((s) => Number(s.trim()))
  .filter(Boolean);

const isAllowedWorkspaceOnProd = (workspaceId: number): boolean =>
  !isProdEnvironment || ALLOWED_WORKSPACE_IDS.includes(workspaceId);

/** Статические env/workspace-ограничения страниц (не переопределяются админкой). */
export const PAGE_ENV_GUARDS = {
  RNP: isAllEnabled,
  Checklist: isAllowedWorkspaceOnProd,
  ConsolidatedChecklist: isDevEnvironment,
  Unit: isAllEnabled,
  Promotions: isAllowedWorkspaceOnProd,
  OPIU: isDevEnvironment,
  FinReportSKU: isDevEnvironment,
  Jam: isAllowedWorkspaceOnProd,
  Stock: isDevEnvironment,
  TelegramReport: isDevEnvironment,
  ExternalCosts: isAllowedWorkspaceOnProd,
  EntryPoints: isDevEnvironment,
  Planning: isAllEnabled,
  PlanningActions: isDevEnvironment,
} as const satisfies Record<string, PageEnabled>;
