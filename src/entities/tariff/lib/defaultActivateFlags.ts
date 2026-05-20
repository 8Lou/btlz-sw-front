import type { CabinetConfig, ModuleKey, SkuPackSize } from '../model/types';

export function defaultActivateModuleToday(): Record<ModuleKey, boolean> {
  return { gem: false, fin: false };
}

export function defaultActivateSkuPackToday(): Record<SkuPackSize, boolean> {
  return { 10: false, 50: false, 100: false, 500: false };
}

export function withDefaultActivateFlags(
  partial: Omit<
    CabinetConfig,
    'activateModuleToday' | 'activateSkuPackToday' | 'activateExtraUsersToday' | 'explicitRenewal'
  >,
): CabinetConfig {
  return {
    ...partial,
    activateModuleToday: defaultActivateModuleToday(),
    activateSkuPackToday: defaultActivateSkuPackToday(),
    activateExtraUsersToday: false,
    explicitRenewal: false,
  };
}
