import { MonthlyPlanningRow } from './MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from './MonthlyPlanningTotals';

export type { MonthlyPlanningTotals } from './MonthlyPlanningTotals';

export type PlanType = 'orders_sum' | 'orders_count' | 'buyouts_sum' | 'buyouts_count';

export type DrrType = 'from_orders' | 'from_buyouts';

export interface MonthlyPlanningFilters {
  month?: number;
  isWeeklyCalculation?: boolean;
  planType?: PlanType;
  drrType?: DrrType;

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
  planMonth?: number | null;
  planMonthW1?: number | null;
  planMonthW2?: number | null;
  planMonthW3?: number | null;
  planMonthW4?: number | null;
  planMonthW5?: number | null;
  drrMonth?: number | null;
  drrW1?: number | null;
  drrW2?: number | null;
  drrW3?: number | null;
  drrW4?: number | null;
  drrW5?: number | null;
  advSum?: number | null;
  buyoutPercent?: number | null;
  sebesRub?: number | null;
  markirovkaRub?: number | null;
  percMp?: number | null;
  acquiringPerc?: number | null;
  taxTotalPerc?: number | null;
  deliveryMpWithBuyoutRub?: number | null;
  hranenieRub?: number | null;
  spp?: number | null;
  additionalCosts?: number | null;
  priemkaRub?: number | null;
  marketPeriod1?: number | null;
  marketPeriod2?: number | null;
  forecastDaysInStock?: number | null;
  forecastMarketPercent?: number | null;
  strategy?: string | null;
  fromSeasonPlan?: boolean;
  mainCluster?: string | null;
  drrRubW1?: number | null;
  drrRubW2?: number | null;
  drrRubW3?: number | null;
  drrRubW4?: number | null;
  drrRubW5?: number | null;
  drrRubMonth?: number | null;
  isAgreed?: boolean;
  isPlanCompleted?: boolean;
}
