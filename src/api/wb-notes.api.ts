import { API_URL } from './config';
import { apiJson, apiFetch } from './client';
import type { WbNote } from './model';

export async function getWbNotes(
  workspaceId: number,
  nmId: number,
  dateFrom?: string,
): Promise<WbNote[]> {
  const url = new URL(`${API_URL}/wb-notes`);

  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('nmId', nmId.toString());

  if (dateFrom) {
    url.searchParams.append('dateFrom', dateFrom);
  }

  return apiJson<WbNote[]>(url.toString(), { method: 'GET' });
}

export async function createWbNote(
  workspaceId: number,
  data: { date: string; nmId: number; text: string },
): Promise<WbNote> {
  const url = new URL(`${API_URL}/wb-notes`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<WbNote>(url.toString(), {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateWbNote(
  workspaceId: number,
  id: string,
  data: { text: string },
): Promise<WbNote> {
  const url = new URL(`${API_URL}/wb-notes/${id}`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<WbNote>(url.toString(), {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteWbNote(workspaceId: number, id: string): Promise<void> {
  const url = new URL(`${API_URL}/wb-notes/${id}`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  await apiFetch(url.toString(), { method: 'DELETE' });
}
