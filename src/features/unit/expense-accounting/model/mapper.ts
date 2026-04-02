import { WbBarcodeRecord } from './barcode.types';
import { ExpenseAccountingData, ExpenseRecord, ProductOption } from './types';

export class ExpenseMapperService {
  static apiToRecords(barcodes: WbBarcodeRecord[]): ExpenseRecord[] {
    return barcodes.map((b) => {
      return {
        entryDate: new Date(b.entryDate),
        isSaved: true,
        items: b.items.map((item) => {
          return {
            ...item,
          };
        }),
      };
    });
  }

  static apiToTable(options: ProductOption[], barcodes: WbBarcodeRecord[]): ExpenseAccountingData {
    return {
      options,
      records: ExpenseMapperService.apiToRecords(barcodes),
    };
  }
}
