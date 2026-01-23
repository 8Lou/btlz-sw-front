import { MonthlyPlanningRow } from './MonthlyPlanningRow';

export interface MonthlyPlanningFilters {
  month?: number;
  isWeeklyCalculation?: boolean;

  nmId?: string[];
  abcCategory?: null | MonthlyPlanningRow['abc_category'];
  strategy?: string;
  fromSeasonPlan?: null | boolean;
  mainCluster?: string;
}

export interface MonthlyPlanningSort {
  id: string;
  desc: boolean;
}

export interface MonthlyPlanningResponse {
  data: MonthlyPlanningRow[];
  pagination?: {
    total: number;
  };
}