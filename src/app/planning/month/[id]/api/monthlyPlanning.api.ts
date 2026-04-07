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

// TODO: MONTHLY_PLANNING_API_URL — переключить на реальный API,
// когда эндпоинт /wb-plan-month будет стабилен.
export const USE_MONTHLY_PLANNING_MOCK = false;

const MONTHLY_PLANNING_API_URL = USE_MONTHLY_PLANNING_MOCK
  ? typeof window !== 'undefined'
    ? `${window.origin}/api-mock`
    : '/api-mock'
  : API_URL;

type MonthlyPlanningApiRow = MonthlyPlanningRow & {
  imageUrl?: string;
  product_image_url?: string;
  forecast_market_percent?: number;
};

function normalizeRowImage(row: MonthlyPlanningRow): MonthlyPlanningRow {
  const r = row as MonthlyPlanningApiRow;
  const productImageUrl = r.productImageUrl || r.imageUrl || r.product_image_url;
  const forecastMarketPercent = r.forecastMarketPercent ?? r.forecast_market_percent;

  const updates: Partial<MonthlyPlanningRow> = {};
  if (productImageUrl) updates.productImageUrl = productImageUrl;
  if (forecastMarketPercent !== undefined) updates.forecastMarketPercent = forecastMarketPercent;

  if (Object.keys(updates).length === 0) return row;
  return { ...row, ...updates };
}

function normalizeMonthlyPlanningResponse(
  raw: MonthlyPlanningResponse | MonthlyPlanningRow[],
): MonthlyPlanningResponse {
  const normalizeData = (data: MonthlyPlanningRow[]) => data.map(normalizeRowImage);

  if (Array.isArray(raw)) {
    return { data: normalizeData(raw) };
  }
  const clusterOptions = raw.clusters ?? raw.cluster_options;
  if (clusterOptions?.length && raw.data) {
    return {
      ...raw,
      data: normalizeData(raw.data).map((row) => ({
        ...row,
        clusters: clusterOptions,
      })),
    };
  }
  return { ...raw, data: raw.data ? normalizeData(raw.data) : raw.data };
}

export async function getMonthlyPlanningData(
  workspaceId: number,
  filters?: MonthlyPlanningFilters,
  sort?: MonthlyPlanningSortPayload | null,
): Promise<MonthlyPlanningResponse> {
  const url = `${MONTHLY_PLANNING_API_URL}/wb-plan-month/data?workspaceId=${workspaceId.toString()}`;

  const monthNum = filters?.month ?? new Date().getMonth() + 1;
  const filtersArray = buildFiltersArray(filters);
  const body: Record<string, unknown> = {
    month: toMonthIsoString(monthNum),
    filters: filtersArray,
    sort: sort ?? null,
  };
  if (filters?.isWeeklyCalculation !== undefined) {
    body.isDetailedByWeeks = filters.isWeeklyCalculation;
  }
  if (filters?.planType) {
    body.planType = filters.planType;
  }
  if (filters?.drrType) {
    body.drrType = filters.drrType;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const raw = await handleResponse<MonthlyPlanningResponse | MonthlyPlanningRow[]>(res);
  return normalizeMonthlyPlanningResponse(raw);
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
}

export interface SkuSelectorResponse {
  categories: string[];
  tradeMarks: string[];
  tags: string[];
  splices: string[];
  cabinets: string[];
  items: SkuSelectorItem[];
}

type SkuSelectorApiItem = SkuSelectorItem & {
  productImageUrl?: string;
  image_url?: string;
  product_image_url?: string;
};

function normalizeSkuSelectorItems(items?: SkuSelectorItem[]): SkuSelectorItem[] {
  if (!items?.length) return [];
  return items.map((item) => {
    const r = item as SkuSelectorApiItem;
    const imageUrl =
      r.basket || r.imageUrl || r.productImageUrl || r.image_url || r.product_image_url;
    return imageUrl ? { ...item, imageUrl } : item;
  });
}

export async function getSkuSelectorData(
  workspaceId: number,
  monthNum: number,
  params: {
    mode: SkuSelectorMode;
    search?: string;
    category?: string;
    tradeMark?: string;
    tag?: string;
    splice?: string;
    cabinet?: string;
  },
): Promise<SkuSelectorResponse> {
  const month = toMonthIsoString(monthNum);
  const url = new URL(`${MONTHLY_PLANNING_API_URL}/wb-plan-month/sku-selector`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('month', month);
  url.searchParams.append('mode', params.mode);

  if (params.search) {
    url.searchParams.append('search', params.search);
  }
  if (params.category) {
    url.searchParams.append('category', params.category);
  }
  if (params.tradeMark) {
    url.searchParams.append('tradeMark', params.tradeMark);
  }
  if (params.tag) {
    url.searchParams.append('tag', params.tag);
  }
  if (params.splice) {
    url.searchParams.append('splice', params.splice);
  }
  if (params.cabinet) {
    url.searchParams.append('cabinet', params.cabinet);
  }

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  const raw = await handleResponse<SkuSelectorResponse>(res);
  return {
    ...raw,
    items: normalizeSkuSelectorItems(raw.items),
  };
}

const UPSERT_OPTIONAL_KEYS: (keyof Omit<MonthlyPlanningUpsertItem, 'nmId' | 'date'>)[] = [
  'planMonth',
  'planMonthW1',
  'planMonthW2',
  'planMonthW3',
  'planMonthW4',
  'planMonthW5',
  'drrMonth',
  'drrW1',
  'drrW2',
  'drrW3',
  'drrW4',
  'drrW5',
  'drrRubW1',
  'drrRubW2',
  'drrRubW3',
  'drrRubW4',
  'drrRubW5',
  'drrRubMonth',
  'advSum',
  'buyoutPercent',
  'sebesRub',
  'markirovkaRub',
  'percMp',
  'acquiringPerc',
  'taxTotalPerc',
  'deliveryMpWithBuyoutRub',
  'hranenieRub',
  'spp',
  'additionalCosts',
  'priemkaRub',
  'marketPeriod1',
  'marketPeriod2',
  'forecastDaysInStock',
  'forecastMarketPercent',
  'strategy',
  'fromSeasonPlan',
  'mainCluster',
  'isAgreed',
  'isPlanCompleted',
];

function upsertItemToBackend(
  item: Omit<MonthlyPlanningUpsertItem, 'date'> & { date: string },
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    nmId: item.nmId,
    date: item.date,
  };
  for (const key of UPSERT_OPTIONAL_KEYS) {
    if (item[key] !== undefined) payload[key] = item[key];
  }
  return payload;
}

export async function upsertMonthlyPlanning(
  workspaceId: number,
  monthNum: number,
  items: Omit<MonthlyPlanningUpsertItem, 'date'>[],
): Promise<void> {
  const date = toMonthIsoString(monthNum);
  const data = items.map((item) => upsertItemToBackend({ ...item, date }));

  const url = `${MONTHLY_PLANNING_API_URL}/wb-plan-month/upsert-many?workspaceId=${workspaceId.toString()}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ data }),
  });

  await handleResponse(res);
}
