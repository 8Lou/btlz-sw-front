export enum Strategy {
  TOP = 'В ТОП',
  SALE = 'Распродажа',
}

export const STRATEGY_OPTIONS = Object.values(Strategy);

export const getStrategyTextColor = (value: Strategy | string): string => {
  if (value === Strategy.TOP) return 'text-[#17C653]';
  if (value === Strategy.SALE) return 'text-[#F6B100]';
  return 'text-gray-800';
};
