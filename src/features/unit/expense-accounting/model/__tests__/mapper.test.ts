import { WbBarcodeRecord } from '../barcode.types';
import { ExpenseMapperService } from '../mapper';
import type { ProductOption } from '../types';

describe('ExpenseMapperService', () => {
  const mockWbBarcodeRecord: WbBarcodeRecord = {
    entryDate: '2024-01-15',
    items: [
      {
        barcode: '1234567890',
        sebesRub: 100,
        markirovkaRub: 20,
        additionalCosts: 5,
      },
    ],
  };

  const mockProductOptions: ProductOption[] = [
    { barcode: '1234567890', techSize: '42' },
    { barcode: '0987654321', techSize: '44' },
  ];

  describe('apiToRecords', () => {
    it('converts WbBarcodeRecord array to ExpenseRecord array', () => {
      const result = ExpenseMapperService.apiToRecords([mockWbBarcodeRecord]);

      expect(result).toHaveLength(1);
      expect(result[0].entryDate).toEqual(new Date('2024-01-15'));
      expect(result[0].isSaved).toBe(true);
      expect(result[0].items).toEqual(mockWbBarcodeRecord.items);
    });

    it('converts multiple records', () => {
      const records: WbBarcodeRecord[] = [
        {
          entryDate: '2024-01-15',
          items: [{ barcode: '123', sebesRub: 100, markirovkaRub: 20, additionalCosts: 5 }],
        },
        {
          entryDate: '2024-01-16',
          items: [{ barcode: '456', sebesRub: 200, markirovkaRub: 30, additionalCosts: 10 }],
        },
      ];

      const result = ExpenseMapperService.apiToRecords(records);

      expect(result).toHaveLength(2);
      expect(result[0].entryDate).toEqual(new Date('2024-01-15'));
      expect(result[1].entryDate).toEqual(new Date('2024-01-16'));
    });

    it('returns empty array for empty input', () => {
      const result = ExpenseMapperService.apiToRecords([]);

      expect(result).toEqual([]);
    });

    it('preserves all item properties', () => {
      const result = ExpenseMapperService.apiToRecords([mockWbBarcodeRecord]);
      const item = result[0].items[0];

      expect(item.barcode).toBe('1234567890');
      expect(item.sebesRub).toBe(100);
      expect(item.markirovkaRub).toBe(20);
      expect(item.additionalCosts).toBe(5);
    });
  });

  describe('apiToTable', () => {
    it('creates ExpenseAccountingData with options and records', () => {
      const result = ExpenseMapperService.apiToTable(mockProductOptions, [mockWbBarcodeRecord]);

      expect(result.options).toBe(mockProductOptions);
      expect(result.records).toHaveLength(1);
      expect(result.records[0].entryDate).toEqual(new Date('2024-01-15'));
      expect(result.records[0].isSaved).toBe(true);
    });

    it('handles empty barcodes array', () => {
      const result = ExpenseMapperService.apiToTable(mockProductOptions, []);

      expect(result.options).toBe(mockProductOptions);
      expect(result.records).toEqual([]);
    });

    it('maintains order of records', () => {
      const barcodes: WbBarcodeRecord[] = [
        {
          entryDate: '2024-01-16',
          items: [{ barcode: '456', sebesRub: 200, markirovkaRub: 30, additionalCosts: 10 }],
        },
        {
          entryDate: '2024-01-15',
          items: [{ barcode: '123', sebesRub: 100, markirovkaRub: 20, additionalCosts: 5 }],
        },
      ];

      const result = ExpenseMapperService.apiToTable(mockProductOptions, barcodes);

      expect(result.records[0].entryDate).toEqual(new Date('2024-01-16'));
      expect(result.records[1].entryDate).toEqual(new Date('2024-01-15'));
    });
  });
});
