import { API_URL } from './config';
import { apiJson } from './client';

interface GetWbChecklistRequest {
  nmId: number;
  workspaceId: number;
  dateFrom: string;
}

interface GetWbChecklistOptions {
  baseUrl?: string;
}

export async function getWbChecklist<T>(
  request: GetWbChecklistRequest,
  options?: GetWbChecklistOptions,
): Promise<T> {
  const { nmId, workspaceId, dateFrom } = request;
  const baseUrl = options?.baseUrl ?? API_URL;
  const url = `${baseUrl}/wb-checklist/getAll?workspaceId=${workspaceId}`;

  return apiJson<T>(url, {
    method: 'POST',
    body: JSON.stringify({ nmId, dateFrom }),
  });
}
