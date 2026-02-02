import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';

export interface ImportUnitDataParams {
  workspaceId: number;
  headers: string[];
  rows: Record<string, string | number | null>[];
}

export interface ImportUnitDataResponse {
  message?: string;
  success?: boolean;
}

export async function importUnitData(
  params: ImportUnitDataParams,
): Promise<ImportUnitDataResponse> {
  const { workspaceId, headers, rows } = params;

  const res = await fetch(`${API_URL}/wb-unit-import/${workspaceId}`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ headers, rows }),
  });

  return handleResponse<ImportUnitDataResponse>(res);
}
