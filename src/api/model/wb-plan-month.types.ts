import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';
import type { MonthlyPlanningTotals } from '@/app/planning/month/[id]/model/MonthlyPlanningTotals';

export type PlanType = 'orders_sum' | 'orders_count' | 'buyouts_sum' | 'buyouts_count';

export type DrrType = 'from_orders' | 'from_buyouts';

export interface MonthlyPlanningFilters {
  month?: number;
  year?: number;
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

export interface MonthlyPlanningPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
}

export interface MonthlyPlanningResponse {
  data: MonthlyPlanningRow[];
  pagination?: MonthlyPlanningPagination;
  totals?: MonthlyPlanningTotals;
  clusters?: string[];
}

export type WeekNumber = 1 | 2 | 3 | 4 | 5;

export interface WeekPercentPatch {
  week: WeekNumber;
  percent: number;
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
  priceBeforeSpp?: number | null;
  priceWithSpp?: number | null;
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
  forecastSalesTrend?: number | null;
  forecastExternalSales?: number | null;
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
  weekPercentPatch?: WeekPercentPatch;
}

/** Апсерт метод — для этих полей в теле запроса отправляем null вместо 0. */
export const MONTHLY_PLANNING_UPSERT_NULL_IF_ZERO: (keyof MonthlyPlanningUpsertItem)[] = [
  'sebesRub',
  'deliveryMpWithBuyoutRub',
  'hranenieRub',
  'acquiringPerc',
  'taxTotalPerc',
  'spp',
  'priceBeforeSpp',
  'priceWithSpp',
  'percMp',
];

export interface PlannedSkusResponse {
  nmIds: number[];
}

export type SkuSelectorMode = 'manage' | 'filter';

export interface SkuSelectorItem {
  nmId: number;
  title: string;
  vendorCode: string;
  basket: string;
  category: string;
  tradeMark: string;
  splice: string;
  cabinet: string;
  tags: string[];
  imageUrl?: string;
  productImageUrl?: string;
}

export interface SkuSelectorResponse {
  categories: string[];
  tradeMarks: string[];
  tags: string[];
  splices: string[];
  cabinets: string[];
  items: SkuSelectorItem[];
}
