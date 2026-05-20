import type { BillingCabinet } from '@/entities/cabinet';
import type { CabinetConfig, ModuleKey, SkuPackSize } from '@/entities/tariff';
import {
  EXTRA_USER_PRICE,
  MODULE_PRICES,
  SKU_PACK_PRICES,
} from '@/app/api-mock/billing/_config/prices';
import { mapCabinetsForPricing } from '@/entities/tariff';

import { fullDaysUntilExpiry } from './cabinetSubscriptionUi';

const DAYS_PER_MONTH = 30;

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
  _cabinet: BillingCabinet,
  _size: SkuPackSize,
  _editIntent: TariffEditIntent,
): number {
  return 0;
}

export function minExtraUsers(
  _draft: CabinetConfig,
  _cabinet: BillingCabinet,
  _editIntent: TariffEditIntent,
): number {
  return 0;
}

export function isModuleInSubscription(cabinet: BillingCabinet, key: ModuleKey): boolean {
  const sub = cabinet.activeSubscription;

  return sub !== null && sub.tariff !== 'trial' && sub.modules[key];
}

export function activateTodayModulePrice(
  cabinet: BillingCabinet,
  key: ModuleKey,
): number | undefined {
  const days = subscriptionDaysRemaining(cabinet);

  if (days === null || days <= 0) return undefined;

  return Math.round((MODULE_PRICES[key] * days) / DAYS_PER_MONTH);
}

export function activateTodaySkuPrice(
  cabinet: BillingCabinet,
  size: SkuPackSize,
  deltaQty: number,
): number | undefined {
  const days = subscriptionDaysRemaining(cabinet);

  if (days === null || days <= 0 || deltaQty <= 0) return undefined;

  return Math.round((SKU_PACK_PRICES[size] * deltaQty * days) / DAYS_PER_MONTH);
}

export function activateTodayExtraUsersPrice(
  cabinet: BillingCabinet,
  delta: number,
): number | undefined {
  const days = subscriptionDaysRemaining(cabinet);

  if (days === null || days <= 0 || delta <= 0) return undefined;

  return Math.round((EXTRA_USER_PRICE * delta * days) / DAYS_PER_MONTH);
}

export function pricingCabinetForEdit(cabinet: BillingCabinet) {
  return mapCabinetsForPricing([cabinet])[0];
}
