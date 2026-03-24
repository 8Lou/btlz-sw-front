import type { ExternalCostRow } from '@/app/external-costs/[id]/types';
import { preserveRowsOrder } from './preserveRowsOrder';

const createRow = (id: string, title: string): ExternalCostRow => ({
  id,
  nmId: Number(id),
  title,
  vendorCode: null,
  source: 'source',
  dateIntegration: '2026-01-01',
  dateEnd: '2026-01-31',
  costs: 100,
  comment: null,
  sid: null,
});

describe('preserveRowsOrder', () => {
  it('keeps previous order for known row ids', () => {
    const orderMap = { '2': 0, '1': 1, '3': 2 };
    const nextItems = [createRow('1', 'A'), createRow('2', 'B'), createRow('3', 'C')];

    const result = preserveRowsOrder(nextItems, orderMap);

    expect(result.map((row) => row.id)).toEqual(['2', '1', '3']);
  });

  it('puts new rows without known order to the end', () => {
    const orderMap = { '2': 0 };
    const nextItems = [createRow('1', 'A'), createRow('2', 'B'), createRow('3', 'C')];

    const result = preserveRowsOrder(nextItems, orderMap);

    expect(result.map((row) => row.id)).toEqual(['2', '1', '3']);
  });

  it('keeps stable relative order for rows missing in order map', () => {
    const orderMap = {};
    const nextItems = [createRow('4', 'A'), createRow('5', 'B'), createRow('6', 'C')];

    const result = preserveRowsOrder(nextItems, orderMap);

    expect(result.map((row) => row.id)).toEqual(['4', '5', '6']);
  });
});
