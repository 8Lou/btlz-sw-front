export interface WbBarcodeResponse {
  nmId: number;
  occupiedDates: string[];
  dates: WbBarcodeRecord[];
}

export interface WbBarcodeRecord {
  entryDate: string;
  items: {
    barcode: string;
    sebesRub: number | null;
    markirovkaRub: number | null;
    additionalCosts: number | null;
  }[];
}

export interface WbBarcodeCreateDTO {
  nmId: number;
  entryDate: string;
  items: {
    barcode: string;
    sebesRub: number | null;
    markirovkaRub: number | null;
    additionalCosts: number | null;
  }[];
}
