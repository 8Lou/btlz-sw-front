import { isDevEnvironment } from '@/shared/consts/environment';

export const ENABLED_PAGES = {
  RNP: true,
  Checklist: isDevEnvironment,
  ConsolidatedChecklist: isDevEnvironment,
  Unit: isDevEnvironment,
  Promotions: isDevEnvironment,
  OPIU: isDevEnvironment,
  FinReportSKU: isDevEnvironment,
  Jam: isDevEnvironment,
  Stock: isDevEnvironment,
  TelegramReport: isDevEnvironment,
  ExternalCosts: isDevEnvironment,
  Planning: isDevEnvironment,
};
