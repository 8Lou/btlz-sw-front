import { API_URL } from './config';
import { apiJson } from './client';
import type {
  WbCardsFilterTrackedRequest,
  WbCardsFilterTrackedResponse,
  WbCardsFilterTrackedSummary,
  WbCardsFiltersResponse,
  WbCardsResponse,
  WbCardsSearchRequest,
} from './model';

export const USE_WB_CARDS_MOCK = false;

function wbCardsFilterTrackedBaseUrl(): string {
  if (!USE_WB_CARDS_MOCK) return API_URL;

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  return `${origin}/api-mock`;
}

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
  const url = new URL(`${wbCardsFilterTrackedBaseUrl()}/wb-cards/filter/tracked`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<WbCardsFilterTrackedResponse>(url.toString(), {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

// TODO: Использовать GET вместо PATCH запроса. Возможно, перенесется в GET запрос для unit.
export async function getWbCardsFilterTrackedSummary(
  workspaceId: number,
): Promise<WbCardsFilterTrackedSummary> {
  const response = await updateWbCardsFilterTracked(workspaceId, { items: [] });

  return response.summary;
}
