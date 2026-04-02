import { WbBarcodeCreateDTO, WbBarcodeResponse } from '../model/barcode.types';

export interface IWbBarcodesApi {
  get(workspaceId: number, nmIds: number[]): Promise<WbBarcodeResponse[]>;
  create(workspaceId: number, data: WbBarcodeCreateDTO): Promise<WbBarcodeResponse>;
  delete(
    workspaceId: number,
    nmId: number,
    entryDate: string,
  ): Promise<{ success: boolean; message: string }>;
}
