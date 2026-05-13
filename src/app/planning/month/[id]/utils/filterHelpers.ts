import type { MonthlyPlanningFilters } from '../model/types';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

/** Сброс полей фильтра как в чеклисте — только nmId и категории из API */
export const MONTHLY_PLANNING_DEFAULT_PRODUCT_FILTERS: Pick<
  MonthlyPlanningFilters,
  'nmId' | 'abcCategory' | 'strategy' | 'fromSeasonPlan' | 'mainCluster'
> = {
  nmId: [],
  abcCategory: null,
  strategy: '',
  fromSeasonPlan: null,
  mainCluster: '',
};

export const getInitialFilters = (): MonthlyPlanningFilters => ({
  month: new Date().getMonth() + 1,
  year: new Date().getFullYear(),
  ...MONTHLY_PLANNING_DEFAULT_PRODUCT_FILTERS,
});

export const filterRow = (row: MonthlyPlanningRow, filters: MonthlyPlanningFilters): boolean => {
  const nmIds = filters.nmId?.map(Number);

  if (nmIds?.length && !nmIds.includes(row.nmId)) {
    return false;
  }

  if (filters.abcCategory && row.abcCategory !== filters.abcCategory) {
    return false;
  }

  if (filters.strategy && row.strategy !== filters.strategy) {
    return false;
  }

  if (filters.fromSeasonPlan === true && !row.fromSeasonPlan) {
    return false;
  }

  if (filters.fromSeasonPlan === false && row.fromSeasonPlan) {
    return false;
  }

  if (filters.mainCluster && (row.mainCluster ?? '') !== filters.mainCluster) {
    return false;
  }

  return true;
};
