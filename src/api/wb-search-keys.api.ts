import { API_URL } from './config';
import { apiRequest } from './client';
import type { SearchKeyType, SearchKeysParams } from './model';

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
