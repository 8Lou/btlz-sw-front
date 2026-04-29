import type { MonthlyPlanningRow } from '@/app/planning/month/[id]/model/MonthlyPlanningRow';

import { apiJson } from './client';
import { API_URL } from './config';
import { applySnakeCaseAliases, coercePlanningNumber } from './utils/wb-plan-month-row.utils';
import {
  MONTHLY_PLANNING_UPSERT_NULL_IF_ZERO,
  type DrrType,
  type MonthlyPlanningFilters,
  type MonthlyPlanningResponse,
  type MonthlyPlanningSortPayload,
  type MonthlyPlanningUpsertItem,
  type PlanType,
  type PlannedSkusResponse,
  type SkuSelectorItem,
  type SkuSelectorMode,
  type SkuSelectorResponse,
} from './model/wb-plan-month.types';

export function toMonthIsoString(
  monthNum: number,
  year: number = new Date().getFullYear(),
): string {
  const month = String(monthNum).padStart(2, '0');
  return `${year}-${month}-01`;
}

export function toSortField(columnId: string): string {
  return columnId.replace(/_([a-z])/g, (_underscore, letter) => letter.toUpperCase());
}

function buildFiltersArray(filters?: MonthlyPlanningFilters): { type: string; values: string[] }[] {
  if (!filters) return [];
  const filtersPayload: { type: string; values: string[] }[] = [];
  if (filters.nmId?.length) {
    filtersPayload.push({ type: 'nmId', values: filters.nmId });
  }
  if (filters.abcCategory != null) {
    filtersPayload.push({ type: 'abcCategory', values: [String(filters.abcCategory)] });
  }
  if (filters.strategy) {
    filtersPayload.push({ type: 'strategy', values: [filters.strategy] });
  }
  if (filters.fromSeasonPlan !== null && filters.fromSeasonPlan !== undefined) {
    filtersPayload.push({ type: 'fromSeasonPlan', values: [String(filters.fromSeasonPlan)] });
  }
  if (filters.mainCluster) {
    filtersPayload.push({ type: 'mainCluster', values: [filters.mainCluster] });
  }
  return filtersPayload;
}

// TODO: MONTHLY_PLANNING_API_URL — переключить на реальный API,
// когда эндпоинт /wb-plan-month будет стабилен.
export const USE_MONTHLY_PLANNING_MOCK = false;

const MONTHLY_PLANNING_API_URL = USE_MONTHLY_PLANNING_MOCK
  ? typeof window !== 'undefined'
    ? `${window.origin}/api-mock`
    : '/api-mock'
  : API_URL;

function postMonthlyPlanning<T>(
  workspaceId: number,
  path: string,
  body: unknown,
  extraQuery?: Record<string, string | number>,
): Promise<T> {
  const url = new URL(`${MONTHLY_PLANNING_API_URL}/wb-plan-month/${path}`);
  url.searchParams.append('workspaceId', String(workspaceId));
  if (extraQuery) {
    for (const [key, value] of Object.entries(extraQuery)) {
      url.searchParams.append(key, String(value));
    }
  }
  return apiJson<T>(url.toString(), {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

const PLANNING_ROW_NUMERIC_CAMEL: (keyof MonthlyPlanningRow)[] = [
  'priceBeforeSpp',
  'priceWithSpp',
  'spp',
  'buyoutPercent',
  'sebesRub',
  'markirovkaRub',
  'percMp',
  'deliveryMpWithBuyoutRub',
  'hranenieRub',
  'acquiringPerc',
  'taxTotalPerc',
  'priemkaRub',
  'additionalCosts',
];

function coerceNumericStringsInRow(row: MonthlyPlanningRow): MonthlyPlanningRow {
  const normalizedRow: MonthlyPlanningRow = { ...row };

  for (const key of PLANNING_ROW_NUMERIC_CAMEL) {
    const current = normalizedRow[key];
    if (typeof current !== 'string') continue;
    const coerced = coercePlanningNumber(current);
    Reflect.set(normalizedRow, key, coerced);
  }
  return normalizedRow;
}

function readOptionalString(source: object, key: string): string | undefined {
  const value = Reflect.get(source, key);
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function normalizeRowImage(row: MonthlyPlanningRow): MonthlyPlanningRow {
  const productImageUrl =
    row.productImageUrl ??
    readOptionalString(row, 'imageUrl') ??
    readOptionalString(row, 'product_image_url');

  let forecastMarketPercent = row.forecastMarketPercent;
  if (forecastMarketPercent === undefined) {
    const fromSnakeCase = Reflect.get(row, 'forecast_market_percent');
    if (typeof fromSnakeCase === 'number' && Number.isFinite(fromSnakeCase)) {
      forecastMarketPercent = fromSnakeCase;
    }
  }

  const updates: Partial<MonthlyPlanningRow> = {};
  if (productImageUrl) updates.productImageUrl = productImageUrl;
  if (forecastMarketPercent !== undefined) updates.forecastMarketPercent = forecastMarketPercent;

  if (Object.keys(updates).length === 0) return row;
  return { ...row, ...updates };
}

function normalizePlanningRow(row: MonthlyPlanningRow): MonthlyPlanningRow {
  return normalizeRowImage(coerceNumericStringsInRow(applySnakeCaseAliases(row)));
}

function normalizeMonthlyPlanningResponse(
  responseOrRows: MonthlyPlanningResponse | MonthlyPlanningRow[],
): MonthlyPlanningResponse {
  const normalizeData = (data: MonthlyPlanningRow[]) => data.map(normalizePlanningRow);

  if (Array.isArray(responseOrRows)) {
    return { data: normalizeData(responseOrRows) };
  }
  const clusterOptions = responseOrRows.clusters ?? responseOrRows.cluster_options;
  if (clusterOptions?.length && responseOrRows.data) {
    return {
      ...responseOrRows,
      data: normalizeData(responseOrRows.data).map((planRow) => ({
        ...planRow,
        clusters: clusterOptions,
      })),
    };
  }
  return {
    ...responseOrRows,
    data: responseOrRows.data ? normalizeData(responseOrRows.data) : responseOrRows.data,
  };
}

export async function getMonthlyPlanningData(
  workspaceId: number,
  filters?: MonthlyPlanningFilters,
  plannedNmIds?: number[],
  sort?: MonthlyPlanningSortPayload | null,
  page?: number,
  limit?: number,
): Promise<MonthlyPlanningResponse> {
  const monthNum = filters?.month ?? new Date().getMonth() + 1;
  const year = filters?.year ?? new Date().getFullYear();
  const filtersArray = buildFiltersArray(filters);
  const body: Record<string, unknown> = {
    month: toMonthIsoString(monthNum, year),
    nmIds: plannedNmIds ?? [],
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

  const extraQuery: Record<string, string | number> = {};
  if (page && page > 0) extraQuery.page = page;
  if (limit && limit > 0) extraQuery.limit = limit;

  const planningPayload = await postMonthlyPlanning<MonthlyPlanningResponse | MonthlyPlanningRow[]>(
    workspaceId,
    'data',
    body,
    Object.keys(extraQuery).length ? extraQuery : undefined,
  );
  return normalizeMonthlyPlanningResponse(planningPayload);
}

export async function getPlannedSkus(
  workspaceId: number,
  monthNum: number,
  year: number = new Date().getFullYear(),
): Promise<PlannedSkusResponse> {
  const month = toMonthIsoString(monthNum, year);
  const url = `${MONTHLY_PLANNING_API_URL}/wb-plan-month/planned-skus?workspaceId=${workspaceId}&month=${encodeURIComponent(month)}`;

  return apiJson<PlannedSkusResponse>(url, { method: 'GET' });
}

export async function addSkusToMonth(
  workspaceId: number,
  monthNum: number,
  year: number,
  nmIds: number[],
): Promise<void> {
  if (nmIds.length === 0) return;
  await postMonthlyPlanning(workspaceId, 'add-skus', {
    month: toMonthIsoString(monthNum, year),
    nmIds,
  });
}

export async function removeSkusFromMonth(
  workspaceId: number,
  monthNum: number,
  year: number,
  nmIds: number[],
): Promise<void> {
  if (nmIds.length === 0) return;
  const date = toMonthIsoString(monthNum, year);
  await postMonthlyPlanning(workspaceId, 'delete-many', {
    data: nmIds.map((nmId) => ({ nmId, date })),
  });
}

function firstNonEmptyString(values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.length > 0) return value;
  }
  return undefined;
}

function resolveSkuSelectorImageUrl(item: SkuSelectorItem): string | undefined {
  return firstNonEmptyString([
    item.basket,
    item.imageUrl,
    Reflect.get(item, 'productImageUrl'),
    Reflect.get(item, 'image_url'),
    Reflect.get(item, 'product_image_url'),
  ]);
}

function normalizeSkuSelectorItems(items?: SkuSelectorItem[]): SkuSelectorItem[] {
  if (!items?.length) return [];
  return items.map((item) => {
    const imageUrl = resolveSkuSelectorImageUrl(item);
    return imageUrl ? { ...item, imageUrl } : item;
  });
}

export async function getSkuSelectorData(
  workspaceId: number,
  monthNum: number,
  year: number,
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
  const month = toMonthIsoString(monthNum, year);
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

  const skuSelectorResponse = await apiJson<SkuSelectorResponse>(url.toString(), { method: 'GET' });
  return {
    ...skuSelectorResponse,
    items: normalizeSkuSelectorItems(skuSelectorResponse.items),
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
  'priceBeforeSpp',
  'priceWithSpp',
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

type UpsertOptionalField = keyof Omit<MonthlyPlanningUpsertItem, 'nmId' | 'date'>;

function upsertSendsNullInsteadOfZero(field: UpsertOptionalField): boolean {
  return MONTHLY_PLANNING_UPSERT_NULL_IF_ZERO.some((candidate) => candidate === field);
}

function upsertItemToBackend(
  item: Omit<MonthlyPlanningUpsertItem, 'date'> & { date: string },
): MonthlyPlanningUpsertItem {
  let payload: MonthlyPlanningUpsertItem = {
    nmId: item.nmId,
    date: item.date,
  };
  for (const field of UPSERT_OPTIONAL_KEYS) {
    if (item[field] === undefined) continue;
    const value = item[field];
    if (upsertSendsNullInsteadOfZero(field) && value === 0) {
      payload = { ...payload, [field]: null };
    } else {
      payload = { ...payload, [field]: value };
    }
  }
  return payload;
}

export interface MonthlyPlanningUpsertContext {
  /** Если true — бэк вернёт пересчитанные строки для затронутых nm_ids (без ABC). */
  returnRows?: boolean;
  /** Текущий тип плана — нужен бэку для корректного пересчёта derived-полей. */
  planType?: PlanType;
  /** Текущий тип ДРР. */
  drrType?: DrrType;
  /** Понедельный режим. */
  isDetailedByWeeks?: boolean;
}

export interface MonthlyPlanningUpsertResponse {
  count: number;
  /** Пересчитанные строки (если returnRows=true). ABC в них NULL — фронт обязан сохранить прежнее значение. */
  rows?: MonthlyPlanningRow[];
  planType?: PlanType;
  drrType?: DrrType;
  isDetailedByWeeks?: boolean;
}

interface UpsertManyBackendResponse {
  count?: number;
  rows?: MonthlyPlanningRow[];
  plan_type?: PlanType;
  drr_type?: DrrType;
  is_detailed_by_weeks?: boolean;
}

interface UpsertManyRequestBody {
  data: MonthlyPlanningUpsertItem[];
  returnRows?: boolean;
  planType?: PlanType;
  drrType?: DrrType;
  isDetailedByWeeks?: boolean;
}

function normalizeUpsertRows(rows?: MonthlyPlanningRow[]): MonthlyPlanningRow[] | undefined {
  return rows?.map(normalizePlanningRow);
}

function normalizeUpsertManyResponse(
  response: UpsertManyBackendResponse | undefined,
): MonthlyPlanningUpsertResponse {
  const {
    count = 0,
    rows,
    plan_type: planType,
    drr_type: drrType,
    is_detailed_by_weeks: isDetailedByWeeks,
  } = response ?? {};

  return {
    count,
    rows: normalizeUpsertRows(rows),
    planType,
    drrType,
    isDetailedByWeeks,
  };
}

export async function upsertMonthlyPlanning(
  workspaceId: number,
  monthNum: number,
  items: Omit<MonthlyPlanningUpsertItem, 'date'>[],
  year: number = new Date().getFullYear(),
  context?: MonthlyPlanningUpsertContext,
): Promise<MonthlyPlanningUpsertResponse> {
  const date = toMonthIsoString(monthNum, year);
  const data = items.map((item) => upsertItemToBackend({ ...item, date }));

  const body: UpsertManyRequestBody = { data };
  if (context?.returnRows) body.returnRows = true;
  if (context?.planType) body.planType = context.planType;
  if (context?.drrType) body.drrType = context.drrType;
  if (context?.isDetailedByWeeks !== undefined) {
    body.isDetailedByWeeks = context.isDetailedByWeeks;
  }

  const response = await postMonthlyPlanning<UpsertManyBackendResponse>(
    workspaceId,
    'upsert-many',
    body,
  );

  return normalizeUpsertManyResponse(response);
}
