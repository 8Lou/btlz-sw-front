import type { CabinetConfig, ModuleKey, SkuPackSize } from '../model/types';

export function defaultActivateModuleToday(): Record<ModuleKey, boolean> {
  return { gem: false, fin: false };
}

export function defaultActivateSkuPackToday(): Record<SkuPackSize, boolean> {
  return { 10: false, 50: false, 100: false, 500: false };
}

type CabinetConfigCore = Omit<
  CabinetConfig,
  'activateModuleToday' | 'activateSkuPackToday' | 'activateExtraUsersToday' | 'explicitRenewal'
>;

type ActivateFlagsPartial = Partial<
  Pick<
    CabinetConfig,
    'activateModuleToday' | 'activateSkuPackToday' | 'activateExtraUsersToday' | 'explicitRenewal'
  >
>;

export function withDefaultActivateFlags(
  partial: CabinetConfigCore & ActivateFlagsPartial,
): CabinetConfig {
  return {
    activateModuleToday: defaultActivateModuleToday(),
    activateSkuPackToday: defaultActivateSkuPackToday(),
    activateExtraUsersToday: false,
    explicitRenewal: false,
    ...partial,
  };
}
