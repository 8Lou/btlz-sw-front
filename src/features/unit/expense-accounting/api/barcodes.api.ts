import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';
import { WbBarcodeCreateDTO, WbBarcodeResponse } from '../model/barcode.types';
import { IWbBarcodesApi } from './barcodes.interface';

export class WbBarcodesRealApi implements IWbBarcodesApi {
  async get(workspaceId: number, nmIds: number[]): Promise<WbBarcodeResponse[]> {
    const queryParams = new URLSearchParams();

    nmIds.forEach((nmId) => {
      queryParams.append('nmIds', nmId.toString());
    });

    const url = `${API_URL}/wb-unit-barcodes/?workspaceId=${workspaceId}&${queryParams}`;

    const res = await fetch(url, {
      headers: getAuthHeaders(),
    });

    return handleResponse<WbBarcodeResponse[]>(res);
  }

  async create(workspaceId: number, data: WbBarcodeCreateDTO): Promise<WbBarcodeResponse> {
    const queryParams = new URLSearchParams();

    queryParams.append('workspaceId', workspaceId.toString());
    queryParams.append('nmId', data.nmId.toString());
    queryParams.append('entryDate', data.entryDate);

    const res = await fetch(`${API_URL}/wb-unit-barcodes/?${queryParams}`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ items: data.items }),
    });

    return handleResponse<WbBarcodeResponse>(res);
  }

  async delete(
    workspaceId: number,
    nmId: number,
    entryDate: string,
  ): Promise<{ success: boolean; message: string }> {
    const queryParams = new URLSearchParams();

    queryParams.append('workspaceId', workspaceId.toString());
    queryParams.append('nmId', nmId.toString());
    queryParams.append('entryDate', entryDate);

    const res = await fetch(`${API_URL}/wb-unit-barcodes/?${queryParams}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    return await handleResponse<{ success: boolean; message: string }>(res);
  }
}
