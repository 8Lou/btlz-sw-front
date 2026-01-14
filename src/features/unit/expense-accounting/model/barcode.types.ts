export interface WbBarcodeResponse {
  nmId: number;
  dates: WbBarcodeRecord[];
}

export interface WbBarcodeRecord {
  dateFrom: string;
  items: {
    barcode: string;
    sebesRub: number | null;
    markirovkaRub: number | null;
    additionalCosts: number | null;
  }[];
}

export interface WbBarcodeCreateDTO {
  nmId: number;
  dateFrom: string;
  items: {
    barcode: string;
    sebesRub: number | null;
    markirovkaRub: number | null;
    additionalCosts: number | null;
  }[];
}
