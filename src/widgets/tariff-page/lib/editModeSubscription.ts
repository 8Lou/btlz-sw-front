import type { BillingCabinet } from '@/entities/cabinet';
import type { CabinetConfig, ModuleKey, SkuPackSize } from '@/entities/tariff';
import { mapCabinetsForPricing } from '@/entities/tariff';

import { fullDaysUntilExpiry } from './cabinetSubscriptionUi';
import { MIN_OPTION_LINE_QTY } from './editModeQtyConstants';

export type TariffEditIntent = 'configure' | 'dokupka';

export function subscriptionDaysRemaining(cabinet: BillingCabinet): number | null {
  const sub = cabinet.activeSubscription;

  if (!sub || sub.status !== 'active') return null;

  return fullDaysUntilExpiry(sub.expires_at);
}

export function isConfigurePurchaseFlow(
  draft: CabinetConfig,
  cabinet: BillingCabinet,
  editIntent: TariffEditIntent,
): boolean {
  if (editIntent === 'dokupka') return false;

  const sub = cabinet.activeSubscription;

  if (!sub || sub.status !== 'active') return true;

  return draft.explicitRenewal || draft.tariff !== sub.tariff;
}

export function minSkuQtyForSize(
  _draft: CabinetConfig,
  cabinet: BillingCabinet,
  size: SkuPackSize,
  editIntent: TariffEditIntent,
): number {
  if (editIntent !== 'dokupka') return MIN_OPTION_LINE_QTY;

  return cabinet.activeSubscription?.sku_packs[size] ?? MIN_OPTION_LINE_QTY;
}

export function minExtraUsers(
  _draft: CabinetConfig,
  cabinet: BillingCabinet,
  editIntent: TariffEditIntent,
): number {
  if (editIntent !== 'dokupka') return MIN_OPTION_LINE_QTY;

  return cabinet.activeSubscription?.extra_users ?? MIN_OPTION_LINE_QTY;
}

export function isModuleInSubscription(cabinet: BillingCabinet, key: ModuleKey): boolean {
  const sub = cabinet.activeSubscription;

  return sub !== null && sub.tariff !== 'trial' && sub.modules[key];
}

export function pricingCabinetForEdit(cabinet: BillingCabinet) {
  return mapCabinetsForPricing([cabinet])[0];
}
