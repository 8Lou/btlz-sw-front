import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';
import type { ExternalCostRow, ExternalCostsResponse } from '../types';

export type ExternalCostUpdatePayload = Partial<
  Pick<ExternalCostRow, 'source' | 'dateIntegration' | 'dateEnd' | 'costs' | 'comment'>
>;

export type CreateExternalCostPayload = Pick<
  ExternalCostRow,
  'nmId' | 'source' | 'dateIntegration' | 'dateEnd' | 'costs' | 'comment'
>;

export type CreateExternalCostResponse = {
  item: ExternalCostRow;
};

export async function getExternalCostsData(workspaceId: number): Promise<ExternalCostsResponse> {
  const url = new URL(`${API_URL}/wb-external-costs`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  return handleResponse<ExternalCostsResponse | ExternalCostRow[]>(res).then((raw) => {
    if (Array.isArray(raw)) {
      return { items: raw, total: raw.length, page: 1, limit: raw.length };
    }

    return raw;
  });
}

export async function deleteExternalCostById(id: string, workspaceId: number): Promise<void> {
  const url = new URL(`${API_URL}/wb-external-costs/${id}`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  await handleResponse<unknown>(res);
}

export async function createExternalCost(
  workspaceId: number,
  payload: CreateExternalCostPayload,
): Promise<CreateExternalCostResponse> {
  const url = new URL(`${API_URL}/wb-external-costs`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  return handleResponse<CreateExternalCostResponse>(res);
}

export async function updateExternalCost(
  id: string,
  workspaceId: number,
  payload: ExternalCostUpdatePayload,
): Promise<ExternalCostRow> {
  const url = new URL(`${API_URL}/wb-external-costs/${id}`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'PATCH',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return handleResponse<ExternalCostRow>(res);
}
