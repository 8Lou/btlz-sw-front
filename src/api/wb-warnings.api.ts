import { API_URL } from './config';
import { apiJson } from './client';
import type { WbWarning } from './model';

export async function getWbWarnings(workspaceId: number, nmId: number): Promise<WbWarning[]> {
  const url = new URL(`${API_URL}/wb-warnings/current`);

  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('nmId', nmId.toString());

  return apiJson<WbWarning[]>(url.toString(), { method: 'GET' });
}
