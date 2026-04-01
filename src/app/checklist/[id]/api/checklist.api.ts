import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';
import type {
  ChecklistFiltersRequest,
  ChecklistFiltersResponse,
  ChecklistResponse,
} from '../model/checklist.types';

export const USE_CHECKLIST_MOCK = false;

const CHECKLIST_API_URL = USE_CHECKLIST_MOCK ? `${window?.origin ?? ''}/api-mock` : API_URL;

const FOURTEEN_DAYS = 14;

export function getDateFrom(): string {
  const date = new Date();
  date.setDate(date.getDate() - FOURTEEN_DAYS);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function getWbChecklist(
  nmId: number,
  workspaceId: number,
  dateFrom: string,
): Promise<ChecklistResponse> {
  const url = new URL(`${CHECKLIST_API_URL}/wb-checklist/getAll`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      nmId,
      dateFrom,
    }),
  });

  return handleResponse<ChecklistResponse>(res);
}

export async function getWbChecklistFilters(
  workspaceId: number,
  body: ChecklistFiltersRequest,
): Promise<ChecklistFiltersResponse> {
  const url = new URL(`${CHECKLIST_API_URL}/wb-checklist/filters`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });

  return handleResponse<ChecklistFiltersResponse>(res);
}
