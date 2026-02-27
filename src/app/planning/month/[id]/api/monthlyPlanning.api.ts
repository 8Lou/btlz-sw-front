import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import {
  MonthlyPlanningFilters,
  MonthlyPlanningResponse,
  MonthlyPlanningSortPayload,
  MonthlyPlanningUpsertItem,
} from '../model/types';

export function toMonthIsoString(monthNum: number): string {
  const year = new Date().getFullYear();
  const month = String(monthNum).padStart(2, '0');
  return `${year}-${month}-01`;
}

export function toSortField(columnId: string): string {
  return columnId.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function buildFiltersArray(filters?: MonthlyPlanningFilters): { type: string; values: string[] }[] {
  if (!filters) return [];
  const out: { type: string; values: string[] }[] = [];
  if (filters.nmId?.length) {
    out.push({ type: 'nmId', values: filters.nmId });
  }
  if (filters.abcCategory != null) {
    out.push({ type: 'abcCategory', values: [String(filters.abcCategory)] });
  }
  if (filters.strategy) {
    out.push({ type: 'strategy', values: [filters.strategy] });
  }
  if (filters.fromSeasonPlan !== null && filters.fromSeasonPlan !== undefined) {
    out.push({ type: 'fromSeasonPlan', values: [String(filters.fromSeasonPlan)] });
  }
  if (filters.mainCluster) {
    out.push({ type: 'mainCluster', values: [filters.mainCluster] });
  }
  return out;
}

export async function getMonthlyPlanningData(
  workspaceId: number,
  filters?: MonthlyPlanningFilters,
  sort?: MonthlyPlanningSortPayload | null,
): Promise<MonthlyPlanningResponse> {
  const url = new URL(`${API_URL}/wb-plan-month/data`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const monthNum = filters?.month ?? new Date().getMonth() + 1;
  const filtersArray = buildFiltersArray(filters);
  const body = {
    month: toMonthIsoString(monthNum),
    filters: filtersArray,
    sort: sort ?? null,
  };

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const raw = await handleResponse<MonthlyPlanningResponse | MonthlyPlanningRow[]>(res);

  if (Array.isArray(raw)) {
    return { data: raw } as MonthlyPlanningResponse;
  }
  const clusterOptions = raw.clusters ?? raw.cluster_options;
  if (clusterOptions?.length && raw.data) {
    return {
      ...raw,
      data: raw.data.map((row) => ({
        ...row,
        clusters: clusterOptions,
      })),
    };
  }
  return raw;
}

// Converts the upsert element to snake_case for abc_category, main_cluster etc.
function upsertItemToBackend(
  item: Omit<MonthlyPlanningUpsertItem, 'date'> & { date: string },
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    nmId: item.nmId,
    date: item.date,
  };
  if (item.planMonth != null) payload.plan_month = item.planMonth;
  if (item.planMonthW1 != null) payload.plan_month_w1 = item.planMonthW1;
  if (item.planMonthW2 != null) payload.plan_month_w2 = item.planMonthW2;
  if (item.planMonthW3 != null) payload.plan_month_w3 = item.planMonthW3;
  if (item.planMonthW4 != null) payload.plan_month_w4 = item.planMonthW4;
  if (item.planMonthW5 != null) payload.plan_month_w5 = item.planMonthW5;
  if (item.marketPeriod1 != null) payload.marketPeriod1 = item.marketPeriod1;
  if (item.marketPeriod2 != null) payload.marketPeriod2 = item.marketPeriod2;
  if (item.forecastDaysInStock !== undefined)
    payload.forecastDaysInStock = item.forecastDaysInStock;
  if (item.strategy !== undefined) payload.strategy = item.strategy;
  if (item.fromSeasonPlan !== undefined) payload.from_season_plan = item.fromSeasonPlan;
  if (item.mainCluster !== undefined) payload.main_cluster = item.mainCluster;
  if (item.isDetailedByWeeks !== undefined) payload.is_detailed_by_weeks = item.isDetailedByWeeks;
  if (item.isPlanCompleted !== undefined) payload.is_plan_completed = item.isPlanCompleted;
  if (item.isAgreed !== undefined) payload.is_agreed = item.isAgreed;
  return payload;
}

export async function upsertMonthlyPlanning(
  workspaceId: number,
  monthNum: number,
  items: Omit<MonthlyPlanningUpsertItem, 'date'>[],
): Promise<void> {
  const date = toMonthIsoString(monthNum);
  const data = items.map((item) => upsertItemToBackend({ ...item, date }));

  const url = new URL(`${API_URL}/wb-plan-month/upsert-many`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ data }),
  });

  await handleResponse(res);
}
