import { API_URL } from './config';
import { apiJson } from './client';
import type { WbCardsFiltersResponse, WbCardsResponse, WbCardsSearchRequest } from './model';

export async function getWbCardsFilterOptions(
  workspaceId: number,
): Promise<WbCardsFiltersResponse> {
  const url = new URL(`${API_URL}/wb-filters/wb-cards`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<WbCardsFiltersResponse>(url.toString(), {
    method: 'GET',
  });
}

export async function getWbCards<T = WbCardsResponse>(workspaceId: number): Promise<T> {
  const url = new URL(`${API_URL}/wb-cards`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<T>(url.toString(), {
    method: 'GET',
  });
}

export async function searchWbCards(
  workspaceId: number,
  body: WbCardsSearchRequest,
): Promise<WbCardsResponse> {
  const url = new URL(`${API_URL}/wb-cards/search`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<WbCardsResponse>(url.toString(), {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
