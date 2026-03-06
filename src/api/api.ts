import { BuyoutType, CheckType, DrrType } from '@/app/rnp/types';
import { frontFilters, frontSort, UnitRow } from '@/app/unit/[id]/model';
import { User } from '@/shared/types/types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL as string;

if (!API_URL) {
  throw new Error('NEXT_PUBLIC_API_URL is not defined');
}
export const BASE_URL = API_URL.replace(/\/api\/?$/, '');

export class ApiError extends Error {
  statusCode: number;
  statusText: string;

  constructor(message: string, statusCode: number, statusText: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.statusText = statusText;
  }
}

export async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message: string;
    try {
      const json = await res.json();
      message = Array.isArray(json.message)
        ? json.message.join(', ')
        : json.message || `Ошибка ${res.status}`;
    } catch {
      message = `Ошибка ${res.status}: ${res.statusText}`;
    }
    throw new ApiError(message, res.status, res.statusText);
  }
  return res.json();
}

export function getAuthHeaders(includeContentType = true): HeadersInit {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {};

  if (includeContentType) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

export async function login<T>(email: string, password: string): Promise<T> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse<T>(res);
}

export async function register<T>(
  email: string,
  name: string,
  password: string,
  invitationToken?: string | null,
): Promise<T> {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, name, password, invitationToken }),
  });
  return handleResponse<T>(res);
}

export async function logout<T>(): Promise<T> {
  const res = await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    headers: getAuthHeaders(false),
  });
  return handleResponse<T>(res);
}

export type MeResponse = {
  data: User;
  message?: string;
  success?: boolean;
};

export async function getMe<T = MeResponse>(): Promise<T> {
  const res = await fetch(`${API_URL}/users/me`, {
    method: 'GET',
    headers: getAuthHeaders(false),
  });
  return handleResponse<T>(res);
}

export type PatchMePayload = {
  name?: string;
};

export async function patchMe<T>(payload: PatchMePayload): Promise<T> {
  const res = await fetch(`${API_URL}/users/me`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse<T>(res);
}

export type EmailChangePayload = {
  email: string;
};

export async function requestEmailChange<T>(payload: EmailChangePayload): Promise<T> {
  const res = await fetch(`${API_URL}/users/me/email-change`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse<T>(res);
}

export async function createWorkspace<T>(data: {
  name: string;
  description?: string;
  image?: File;
}): Promise<T> {
  const formData = new FormData();
  formData.append('name', data.name);
  if (data.description) {
    formData.append('description', data.description);
  }
  if (data.image) {
    formData.append('image', data.image);
  }

  const res = await fetch(`${API_URL}/workspaces`, {
    method: 'POST',
    headers: getAuthHeaders(false),
    body: formData,
  });
  return handleResponse<T>(res);
}

export async function getWorkspaceByID<T>(id: string | Array<string>): Promise<T> {
  const res = await fetch(`${API_URL}/workspaces/${id}`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export async function updateWorkspace<T>(
  workspaceId: string | number,
  data: {
    name?: string;
    description?: string;
  },
): Promise<T> {
  const res = await fetch(`${API_URL}/workspaces/${workspaceId}`, {
    method: 'PATCH',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify(data),
  });
  return handleResponse<T>(res);
}

export async function verifyEmail<T>(token: string): Promise<T> {
  const res = await fetch(`${API_URL}/auth/verify-email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token }),
  });
  return handleResponse<T>(res);
}

export async function confirmEmailChange<T>(token: string): Promise<T> {
  const res = await fetch(`${API_URL}/users/email-change/confirm`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token }),
  });
  return handleResponse<T>(res);
}

export async function requestPasswordReset<T>(email: string): Promise<T> {
  const res = await fetch(`${API_URL}/auth/request-password-reset`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });
  return handleResponse<T>(res);
}

export async function resetPassword<T>(token: string, password: string): Promise<T> {
  const res = await fetch(`${API_URL}/auth/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token, password }),
  });
  return handleResponse<T>(res);
}

export async function addWbCabinetToken<T>(
  token: string,
  workspaceId: string | number,
  marketplace: 'Wildberries' | 'Ozon' = 'Wildberries',
): Promise<T> {
  const res = await fetch(`${API_URL}/wb-cabinet/workspaces/${workspaceId}/add-token`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ token, marketplace }),
  });
  return handleResponse<T>(res);
}

export async function initializeWbCabinetToken<T>(
  token: string,
  options?: {
    workspaceName?: string;
    marketplace?: 'Wildberries' | 'Ozon';
  },
): Promise<T> {
  const body: { token: string; workspaceName?: string; marketplace: 'Wildberries' | 'Ozon' } = {
    token,
    marketplace: options?.marketplace || 'Wildberries',
  };

  if (options?.workspaceName) {
    body.workspaceName = options.workspaceName;
  }

  const res = await fetch(`${API_URL}/wb-cabinet/initialize-token`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  return handleResponse<T>(res);
}

export async function deleteWbCabinetToken<T>(
  sid: string,
  workspaceId: string | number | Array<string> | Array<number>,
): Promise<T> {
  const res = await fetch(`${API_URL}/wb-cabinet/${sid}/token`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
    body: JSON.stringify({ workspaceId }),
  });
  return handleResponse<T>(res);
}

export async function importUnitData<T>(
  workspaceId: number,
  sid: string,
  date: string,
  headers: string[],
  rows: UnitRow[],
): Promise<T> {
  const url = new URL(`${API_URL}/wb-unit-input/bulk`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('sid', sid);
  url.searchParams.append('date', date);

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ headers, rows }),
  });
  return handleResponse<T>(res);
}

interface filterItem {
  label: string;
  type: string;
  values: { title: string; value: string }[];
}
export async function getFilterFields(workspaceId: number): Promise<{ filters: filterItem[] }> {
  return apiRequest(`${API_URL}/wb-filters/wb-unit?workspaceId=${workspaceId}`, 'GET');
}

interface UnitDataResponse {
  data: UnitRow[];
  pagination: { total: number };
}

export async function getUnitData(
  workspaceId: number,
  sid?: string[],
  page?: number,
  nmIdCount?: number,
  filters?: frontFilters,
  sort?: frontSort,
): Promise<UnitDataResponse> {
  const url = new URL(`${API_URL}/wb-unit`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  if (sid) {
    sid.forEach((id) => url.searchParams.append('sid', id));
  }

  if (page && page > 0) {
    url.searchParams.append('page', page.toString());
  }

  if (nmIdCount && nmIdCount > 0) {
    url.searchParams.append('limit', nmIdCount.toString());
  }

  const filtersArray = [];
  if (filters?.nmId?.length) {
    filtersArray.push({ type: 'nmId', values: filters.nmId });
  }
  if (filters?.brand) {
    filtersArray.push({ type: 'tradeMark', values: [filters.brand] });
  }
  if (filters?.subjectName) {
    filtersArray.push({ type: 'category', values: [filters.subjectName] });
  }
  if (filters?.vendorCode) {
    filtersArray.push({ type: 'vendorCode', values: [filters.vendorCode] });
  }
  if (filters?.tags) {
    filtersArray.push({ type: 'tag', values: [filters.tags] });
  }
  if (filters?.gluing) {
    filtersArray.push({ type: 'splice', values: [filters.gluing] });
  }

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      filters: filtersArray || [],
      sort: sort || null,
    }),
  });
  return handleResponse(res);
}

export async function getExternalCostsData<T>(workspaceId: number): Promise<T> {
  const url = new URL(`${API_URL}/wb-external-costs`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export async function getPromotionData<T>(workspaceId: number): Promise<T> {
  const url = new URL(`${API_URL}/wb-promotion`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export async function createPromotionBySrid<T>(
  workspaceId: number,
  srid: string,
  sid: string,
  data?: {
    promosCosts?: number;
    comment?: string;
    contractor?: string;
    review?: boolean;
    cashback?: boolean;
  },
): Promise<T> {
  interface RequestBody {
    srid: string;
    sid: string;
    promosCosts?: number;
    comment?: string;
    contractor?: string;
    review?: boolean;
    cashback?: boolean;
  }

  const body: RequestBody = { srid, sid };

  if (data) {
    if (data.promosCosts !== undefined) body.promosCosts = data.promosCosts;
    if (data.comment !== undefined) body.comment = data.comment;
    if (data.contractor !== undefined) body.contractor = data.contractor;
    if (data.review !== undefined) body.review = data.review;
    if (data.cashback !== undefined) body.cashback = data.cashback;
  }

  const url = new URL(`${API_URL}/wb-promotion/create-by-srid`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  return handleResponse<T>(res);
}

export async function createPromotionByDateNmId<T>(
  data: Array<{
    workspaceId: string;
    sid: string;
    date: string;
    nmId: string;
    count: number;
    priceWithSpp: number;
    promosCosts: number;
    comment?: string;
    contractor?: string;
    review?: boolean;
    cashback?: boolean;
  }>,
): Promise<T> {
  const res = await fetch(`${API_URL}/wb-promotion/create-by-date-nm-id`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse<T>(res);
}

export async function deletePromotions<T>(ids: string[]): Promise<T> {
  const res = await fetch(`${API_URL}/wb-promotion`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
    body: JSON.stringify({ ids }),
  });
  return handleResponse<T>(res);
}

export async function updatePromotions<T>(
  data: Array<{
    id: string;
    [key: string]: string | number | boolean | null;
  }>,
): Promise<T> {
  const res = await fetch(`${API_URL}/wb-promotion`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse<T>(res);
}

export async function importExternalCostsData<T>(
  workspaceId: number,
  sid: string,
  date: string,
  headers: string[],
  rows: Record<string, string | number | null>[],
): Promise<T> {
  const url = new URL(`${API_URL}/wb-external-costs/bulk`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('sid', sid);

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      date,
      headers,
      rows,
    }),
  });
  return handleResponse<T>(res);
}

export async function deleteExternalCost<T>({
  workspaceId,
  sid,
  nmId,
  dateIntegration,
  source,
  costs,
  comment,
}: {
  workspaceId: number;
  sid: string;
  nmId: string | number;
  dateIntegration: string;
  source: string;
  costs: number;
  comment: string;
}): Promise<T> {
  const url = new URL(`${API_URL}/wb-external-costs/single`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('sid', sid);

  const res = await fetch(url.toString(), {
    method: 'DELETE',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      source,
      nmId,
      dateIntegration,
      costs,
      comment,
    }),
  });
  return handleResponse<T>(res);
}

export async function addExternalCost<T>({
  workspaceId,
  sid,
  nmId,
  source,
  dateIntegration,
  dateEnd,
  costs,
  comment,
}: {
  workspaceId: number;
  sid: string;
  nmId: string | number;
  source: string;
  dateIntegration: string;
  dateEnd: string;
  costs: number;
  comment: string;
}): Promise<T> {
  const url = new URL(`${API_URL}/wb-external-costs/single`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('sid', sid);

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      nmId,
      source,
      dateIntegration,
      dateEnd,
      costs,
      comment,
    }),
  });
  return handleResponse<T>(res);
}

export type DeleteUnitSingle = {
  workspaceId: number;
  sid: string;
  date: string;
  nmId: string;
};

export type DeleteUnitMany = {
  items: DeleteUnitSingle[];
};

export async function deleteUnitData<T>(body: DeleteUnitSingle | DeleteUnitMany): Promise<T> {
  const res = await fetch(`${API_URL}/wb-unit-input/single`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  return handleResponse<T>(res);
}

export type UnitInputPayload = {
  nm_id: number | string;
  sebes_rub: number | string;
  tax_type: string;
  tax: number | string;
  vat_perc: number | string;
  [key: string]: string | number | undefined;
};

export type PatchUnitInputPayload = {
  sid: string;
  workspaceId: number;
  date: string;
  nmId: string | number;
  field: string;
  value: string | number;
};

export async function patchUnitInput<T>(payload: PatchUnitInputPayload): Promise<T> {
  const res = await fetch(`${API_URL}/wb-unit-input/single`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    next: {
      tags: ['unit-table'],
    },
  });
  return handleResponse<T>(res);
}

export type PatchSearchPercentPayload = {
  workspaceId: number;
  sid: string;
  date: string;
  nmId: string | number;
  searchPercent: number;
};

export async function patchSearchPercent<T>(payload: PatchSearchPercentPayload): Promise<T> {
  const { workspaceId, sid, ...body } = payload;
  const url = new URL(`${API_URL}/wb-search-percents`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('sid', sid);

  const res = await fetch(url.toString(), {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
    next: {
      tags: ['unit-table'],
    },
  });
  return handleResponse<T>(res);
}

export async function getWbRnpOptions<T>(workspaceId: number): Promise<T> {
  const url = new URL(`${API_URL}/wb-filters/wb-rnp`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export interface WbTag {
  createdAt: string;
  id: number;
  name: string;
  updatedAt: string;
  workspaceId: number;
}
export async function getTags(workspaceId: number): Promise<WbTag[]> {
  const url = new URL(`${API_URL}/wb-tags`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse<WbTag[]>(res);
}

export interface WbRnpFilter {
  type: 'category' | 'brand' | 'tag' | 'splice' | 'abc';
  values: string[];
}

export interface WbRnpFilterType {
  buyoutType?: BuyoutType;
  drrType?: DrrType;
  checkType?: CheckType;
}

export interface GetWbRnpCommonPayload extends WbRnpFilterType {
  filters?: WbRnpFilter[];
  month: number;
  year?: number;
}

export interface GetWbRnpCommonQuery {
  workspaceId: number;
  sid: string;
  noCache?: boolean;
}

export async function getWbRnpCommon<T>(
  query: GetWbRnpCommonQuery,
  payload: GetWbRnpCommonPayload,
): Promise<T> {
  const { workspaceId, sid = 'all', noCache } = query;
  const { filters, month, year, buyoutType, drrType, checkType } = payload;

  const url = new URL(`${API_URL}/wb-rnp/common`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('sid', sid.toString());
  if (noCache !== undefined) {
    url.searchParams.append('noCache', noCache.toString());
  }

  const body: {
    month: number;
    year?: number;
    filters?: WbRnpFilter[];
    buyoutType?: BuyoutType;
    drrType?: DrrType;
    checkType?: CheckType;
  } = {
    month,
  };

  if (year !== undefined) {
    body.year = year;
  }
  if (filters !== undefined) {
    body.filters = filters;
  }
  if (buyoutType !== undefined) {
    body.buyoutType = buyoutType;
  }
  if (drrType !== undefined) {
    body.drrType = drrType;
  }
  if (checkType !== undefined) {
    body.checkType = checkType;
  }

  const res = await fetch(url.toString(), {
    method: 'POST',
    body: JSON.stringify(body),
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export async function addNewTag<T>(workspaceId: number, tag: { name: string }): Promise<T> {
  const url = new URL(`${API_URL}/wb-tags`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'POST',
    body: JSON.stringify(tag),
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export async function updateTag<T>(
  workspaceId: number,
  tag: { name: string; id: number | string },
): Promise<T> {
  const url = new URL(`${API_URL}/wb-tags`);
  url.searchParams.append('tagId', tag.id.toString());
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'PATCH',
    body: JSON.stringify({ name: tag.name }),
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export async function deleteTag<T>(workspaceId: number, tag: { id: number | string }): Promise<T> {
  const url = new URL(`${API_URL}/wb-tags`);
  url.searchParams.append('tagId', tag.id.toString());
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export interface GetWbRnpCardsQuery {
  workspaceId: number;
  sid: string;
  page?: number;
  limit?: number;
}

export interface GetWbRnpCardsPayload {
  filters?: WbRnpFilter[];
  month: number;
  year?: number;
  sort: string;
  buyoutType?: string;
  drrType?: string;
  checkType?: string;
}

export async function getWbRnpCards<T>(
  query: GetWbRnpCardsQuery,
  payload: GetWbRnpCardsPayload,
): Promise<T> {
  const { workspaceId, sid, page, limit } = query;
  const { filters, month, year, sort, buyoutType, drrType, checkType } = payload;

  const url = new URL(`${API_URL}/v2/wb-rnp/cards`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  if (sid) {
    url.searchParams.append('sid', sid.toString());
  }
  if (page !== undefined) {
    url.searchParams.append('page', page.toString());
  }
  if (limit !== undefined) {
    url.searchParams.append('limit', limit.toString());
  }

  const body: {
    month: number;
    year?: number;
    sort: string;
    filters?: WbRnpFilter[];
    buyoutType?: string;
    drrType?: string;
    checkType?: string;
  } = {
    month,
    sort,
  };

  if (year !== undefined) {
    body.year = year;
  }
  if (filters !== undefined) {
    body.filters = filters;
  }
  if (buyoutType !== undefined) {
    body.buyoutType = buyoutType;
  }
  if (drrType !== undefined) {
    body.drrType = drrType;
  }
  if (checkType !== undefined) {
    body.checkType = checkType;
  }

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  return handleResponse<T>(res);
}

export async function addTagsToCard<T>(
  workspaceId: number,
  data: { sid: string; nmId: number; tagIds: Array<number | string | undefined> },
): Promise<T> {
  const { sid, nmId, tagIds } = data;
  const url = new URL(`${API_URL}/wb-tags/cards/${sid}/${nmId}/add`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'POST',
    body: JSON.stringify({ tagIds: tagIds.filter((el) => el) }),
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export async function deleteTagFromCard<T>(
  workspaceId: number,
  data: { sid: string; nmId: number; tagId: number | string },
): Promise<T> {
  const { sid, nmId, tagId } = data;
  const url = new URL(`${API_URL}/wb-tags/cards/${sid}/${nmId}/tags/${tagId}`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export interface SearchKeyType {
  nmId: number;
  searchKey: string;
  isActive?: boolean;
}
export interface SearchKeyDto {
  createdAt: string;
  nmId: string;
  searchKey: string;
  sid: string;
  updatedAt: string;
  workspaceId: number;
  isActive?: boolean;
}

export async function addSearchKey<T>(
  workspaceId: number,
  data: SearchKeyType[],
  sid?: string,
): Promise<T> {
  const url = new URL(`${API_URL}/wb-search-keys`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  if (sid) url.searchParams.append('sid', sid);

  return apiRequest<T>(url.toString(), 'POST', {
    items: data,
  });
}

export async function deleteSearchKey<T>(
  workspaceId: number,
  value: SearchKeyType[],
  sid?: string,
): Promise<T> {
  const url = new URL(`${API_URL}/wb-search-keys`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  if (sid) url.searchParams.append('sid', sid);

  return apiRequest<T>(url.toString(), 'DELETE', {
    items: value,
  });
}

interface SearchKeysParams {
  workspaceId: number;
  sid: string;
}

export async function enableSearchKey<T>(
  params: SearchKeysParams,
  items: SearchKeyType[],
): Promise<T> {
  const url = new URL(`${API_URL}/wb-search-keys/enable`);
  url.searchParams.append('workspaceId', params.workspaceId.toString());
  url.searchParams.append('sid', params.sid);

  return apiRequest<T>(url.toString(), 'POST', { items: items });
}

export async function disableSearchKey<T>(
  params: SearchKeysParams,
  items: SearchKeyType[],
): Promise<T> {
  const url = new URL(`${API_URL}/wb-search-keys/disable`);
  url.searchParams.append('workspaceId', params.workspaceId.toString());
  url.searchParams.append('sid', params.sid);

  return apiRequest<T>(url.toString(), 'POST', { items: items });
}

async function apiRequest<T>(
  url: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  body?: unknown,
): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: getAuthHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });
  return handleResponse<T>(res);
}

export async function inviteAdmin<T>(
  workspaceId: string | number,
  data: {
    email: string;
    cabinetIds: string[];
  },
): Promise<T> {
  const res = await fetch(`${API_URL}/workspaces/${workspaceId}/invite-admin`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse<T>(res);
}

export async function getUsers<T>(workspaceId: string | Array<string> | undefined): Promise<T> {
  const url = new URL(`${API_URL}/workspaces/${workspaceId}/members`);

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse<T>(res);
}

export async function deleteWorkspaceMember<T>(
  workspaceId: string | number,
  memberId: string | number,
): Promise<T> {
  const res = await fetch(`${API_URL}/workspaces/${workspaceId}/members/${memberId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(false),
  });
  return handleResponse<T>(res);
}

export async function leaveWorkspace<T>(workspaceId: string | number): Promise<T> {
  const res = await fetch(`${API_URL}/workspaces/${workspaceId}/members/me`, {
    method: 'DELETE',
    headers: getAuthHeaders(false),
  });
  return handleResponse<T>(res);
}

export async function updateAdminCabinets<T>(
  workspaceId: number,
  adminId: number,
  data: {
    cabinetIds: string[];
  },
): Promise<T> {
  const res = await fetch(`${API_URL}/workspaces/${workspaceId}/admins/${adminId}/cabinets`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse<T>(res);
}
