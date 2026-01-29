export const ALL_OPTION = "Все";

import { BuyoutType, DrrType, CheckType } from '../types';

export const DEFAULT_FILTERS = {
  buyoutType: BuyoutType.FACT,
  drrType: DrrType.ORDERS,
  checkType: CheckType.WITHOUT_SPP,
} as const;