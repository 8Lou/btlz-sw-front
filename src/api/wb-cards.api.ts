import { API_URL } from './config';
import { apiJson } from './client';
import type {
  WbCardsFilterTrackedRequest,
  WbCardsFilterTrackedResponse,
  WbCardsFiltersResponse,
  WbCardsResponse,
  WbCardsSearchRequest,
} from './model';

export const USE_WB_CARDS_MOCK = false;

const WB_CARDS_API_URL = USE_WB_CARDS_MOCK ? '/api-mock' : API_URL;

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

export async function updateWbCardsFilterTracked(
  workspaceId: number,
  body: WbCardsFilterTrackedRequest,
): Promise<WbCardsFilterTrackedResponse> {
  const url = new URL(`${WB_CARDS_API_URL}/wb-filters/wb-cards/tracked`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<WbCardsFilterTrackedResponse>(url.toString(), {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}
