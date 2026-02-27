import { MonthlyPlanningRow } from './MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from './MonthlyPlanningTotals';

export type { MonthlyPlanningTotals } from './MonthlyPlanningTotals';

export interface MonthlyPlanningFilters {
  month?: number;
  isWeeklyCalculation?: boolean;

  nmId?: string[];
  abcCategory?: null | string;
  strategy?: string;
  fromSeasonPlan?: null | boolean;
  mainCluster?: string;
}

export interface MonthlyPlanningSort {
  id: string;
  desc: boolean;
}

export interface MonthlyPlanningFilterItem {
  type: string;
  values: string[];
}

export interface MonthlyPlanningSortPayload {
  field: string;
  direction: 'ASC' | 'DESC';
}

export interface MonthlyPlanningResponse {
  data: MonthlyPlanningRow[];
  pagination?: {
    total: number;
  };
  totals?: MonthlyPlanningTotals;
  clusters?: string[];
  cluster_options?: string[];
}

export interface MonthlyPlanningUpsertItem {
  nmId: number;
  date: string;
  planMonth?: number;
  planMonthW1?: number;
  planMonthW2?: number;
  planMonthW3?: number;
  planMonthW4?: number;
  planMonthW5?: number;
  marketPeriod1?: number;
  marketPeriod2?: number;
  forecastDaysInStock?: number | null;
  strategy?: string | null;
  fromSeasonPlan?: boolean;
  mainCluster?: string | null;
  isDetailedByWeeks?: boolean;
  isAgreed?: boolean;
  isPlanCompleted?: boolean;
}
