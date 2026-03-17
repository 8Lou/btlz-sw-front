import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';
import { UnitRow } from '@/app/unit/[id]/model';

export interface ImportUnitDataParams {
  workspaceId: number;
  headers: string[];
  rows: UnitRow[];
}

export interface ImportFieldError {
  row?: number;
  field?: string;
  message: string;
}

export interface ImportUnitDataResponse {
  message?: string;
  success?: boolean;
  importedCount?: number;
  errorCount?: number;
  errors?: ImportFieldError[];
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
