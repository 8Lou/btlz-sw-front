import type { frontFilters, frontSort, UnitRow } from '@/app/unit/[id]/model';

import { API_URL } from './config';
import { apiJson, apiRequest } from './client';
import type {
  DeleteUnitMany,
  DeleteUnitSingle,
  PatchSearchPercentPayload,
  PatchUnitInputPayload,
  WbUnitDataResponse,
  WbUnitFacetedOption,
  WbUnitFilterField,
} from './model';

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

  return apiJson<T>(url.toString(), {
    method: 'POST',
    body: JSON.stringify({ headers, rows }),
  });
}

export async function getFilterFields(
  workspaceId: number,
): Promise<{ filters: WbUnitFilterField[] }> {
  return apiRequest(`${API_URL}/wb-filters/wb-unit?workspaceId=${workspaceId}`, 'GET');
}

export async function getUnitFilterOptions(
  workspaceId: number,
  filters: Record<string, Array<string | number>>,
  signal?: AbortSignal,
): Promise<{ options: Record<string, WbUnitFacetedOption[]> }> {
  const url = new URL(`${API_URL}/wb-filters/wb-unit`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson(url.toString(), {
    method: 'POST',
    body: JSON.stringify({ filters }),
    signal,
  });
}

export async function getUnitData(
  workspaceId: number,
  sid?: string[],
  page?: number,
  nmIdCount?: number,
  filters?: frontFilters,
  sort?: frontSort,
): Promise<WbUnitDataResponse> {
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

  if (filters?.cabinet) {
    filtersArray.push({ type: 'cabinet', values: [filters.cabinet] });
  }

  if (filters?.abc) {
    filtersArray.push({ type: 'abc', values: [filters.abc] });
  }

  return apiJson(url.toString(), {
    method: 'POST',
    body: JSON.stringify({
      filters: filtersArray || [],
      sort: sort || null,
    }),
  });
}

export async function deleteUnitData<T>(body: DeleteUnitSingle | DeleteUnitMany): Promise<T> {
  return apiJson<T>(`${API_URL}/wb-unit-input/single`, {
    method: 'DELETE',
    body: JSON.stringify(body),
  });
}

export async function patchUnitInput<T>(payload: PatchUnitInputPayload): Promise<T> {
  return apiJson<T>(`${API_URL}/wb-unit-input/single`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
    next: {
      tags: ['unit-table'],
    },
  });
}

export async function patchSearchPercent<T>(payload: PatchSearchPercentPayload): Promise<T> {
  const { workspaceId, sid, ...body } = payload;
  const url = new URL(`${API_URL}/wb-search-percents`);

  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('sid', sid);

  return apiJson<T>(url.toString(), {
    method: 'PUT',
    body: JSON.stringify(body),
    next: {
      tags: ['unit-table'],
    },
  });
}
