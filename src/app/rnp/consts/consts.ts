import { BuyoutType, DrrType, CheckType } from '../types';

export const ALL_OPTION = 'Все';

export const DEFAULT_SORT_TYPE = 'ordersSumRub';

export const DEFAULT_FILTERS = {
  buyoutType: BuyoutType.FACT,
  drrType: DrrType.ORDERS,
  checkType: CheckType.WITHOUT_SPP,
} as const;
