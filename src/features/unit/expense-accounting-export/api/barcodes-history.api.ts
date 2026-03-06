import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';

export interface WbBarcodesHistory {
  date: string;
  nmId: number;
  barcode: string;
  vendorCode: string;
  subjectName: string;
  sebesRub: number;
  markirovkaRub: number;
  additionalCosts: number;
  deliveryMpWithBuyoutRub: number;
  taxType: string;
  tax: number;
  vatPerc: number;
  percMp: number;
  priemkaRub: number;
  hranenieRub: number;
  acquiringRub: number;
}

export const barcodesHistory = async (workspaceId: number) => {
  const queryParams = new URLSearchParams();

  const url = `${API_URL}/wb-unit-barcodes/history?workspaceId=${workspaceId}&${queryParams}`;

  const res = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<WbBarcodesHistory[]>(res);
};
