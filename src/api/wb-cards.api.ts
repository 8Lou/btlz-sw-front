import { API_URL } from './config';
import { apiJson } from './client';
import type { WbCardsResponse } from './model';

export async function getWbCards<T = WbCardsResponse>(workspaceId: number): Promise<T> {
  const url = new URL(`${API_URL}/wb-cards`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<T>(url.toString(), {
    method: 'GET',
  });
}
