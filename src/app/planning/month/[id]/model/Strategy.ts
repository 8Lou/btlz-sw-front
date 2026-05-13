export enum Strategy {
  TOP = 'В ТОП',
  SALE = 'Распродажа',
}

export const STRATEGY_OPTIONS = Object.values(Strategy);

export const getStrategyTextColor = (value: Strategy | string): string => {
  if (value === Strategy.TOP) return 'text-success';

  if (value === Strategy.SALE) return 'text-warning';

  return 'text-gray-800';
};
