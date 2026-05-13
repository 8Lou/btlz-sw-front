import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';

export interface TaxRateMonthData {
  month: number;
  taxType: string;
  rate: number;
  vatRate: number;
}

export interface GetTaxRateResponse {
  months: TaxRateMonthData[];
}

export interface SaveTaxRateResponse {
  success: boolean;
}

export async function getTaxRates(
  workspaceId: string,
  sid: string,
  year: number,
): Promise<GetTaxRateResponse> {
  const params = new URLSearchParams({
    workspaceId,
    sid,
    year: String(year),
  });
  const res = await fetch(`${API_URL}/wb-tax-rate?${params}`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  return handleResponse<GetTaxRateResponse>(res);
}

export async function saveTaxRates(
  workspaceId: string,
  sid: string,
  year: number,
  months: TaxRateMonthData[],
): Promise<SaveTaxRateResponse> {
  const params = new URLSearchParams({
    workspaceId,
    sid,
  });
  const res = await fetch(`${API_URL}/wb-tax-rate?${params}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ year, months }),
  });

  return handleResponse<SaveTaxRateResponse>(res);
}
