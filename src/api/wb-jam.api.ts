import { API_URL } from './config';
import { apiJson } from './client';
import {
  WbJamDataResponseDto,
  WbJamFiltersRequestDto,
  WbJamFiltersResponseDto,
} from './model/wb-jam.types';

const stringifyData = <T extends object>(data: T) =>
  Object.fromEntries(Object.entries(data).map(([key, value]) => [key, String(value)]));

export async function getWbJamData<T = WbJamDataResponseDto>(
  workspaceId: number,
  nmId: number,
  dateFrom: string,
  dateTo: string,
): Promise<T> {
  const url = new URL(`${API_URL}/v1/wb-jam/data`);

  url.search = new URLSearchParams(
    stringifyData({ workspaceId, nmId, dateFrom, dateTo }),
  ).toString();

  return apiJson<T>(url.toString(), {
    method: 'GET',
  });
}

export async function getWbJamFilters<T = WbJamFiltersResponseDto>(
  workspaceId: number,
  payload: WbJamFiltersRequestDto,
): Promise<T> {
  const url = new URL(`${API_URL}/v1/wb-jam/filters`);

  url.search = new URLSearchParams(stringifyData({ workspaceId })).toString();

  return apiJson<T>(url.toString(), {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
