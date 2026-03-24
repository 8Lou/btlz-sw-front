import type { ExternalCostRow } from '@/app/external-costs/[id]/types';
import { buildExternalCostUpdatePayload, mergeExternalCostRowById } from './upsertRow';

const createRow = (id: string, source = 'source'): ExternalCostRow => ({
  id,
  nmId: Number(id),
  title: `row-${id}`,
  vendorCode: null,
  source,
  dateIntegration: '2026-01-01',
  dateEnd: '2026-01-31',
  costs: 100,
  comment: null,
  sid: null,
});

describe('upsertRow utils', () => {
  describe('buildExternalCostUpdatePayload', () => {
    it('returns only supported fields from updates', () => {
      const payload = buildExternalCostUpdatePayload({
        source: 'new-source',
        dateIntegration: '2026-02-01',
        dateEnd: '2026-02-28',
        costs: 200,
        comment: 'note',
        nmId: 123,
      });

      expect(payload).toEqual({
        source: 'new-source',
        dateIntegration: '2026-02-01',
        dateEnd: '2026-02-28',
        costs: 200,
        comment: 'note',
      });
    });

    it('keeps explicit undefined values for fields present in updates', () => {
      const payload = buildExternalCostUpdatePayload({ comment: undefined });

      expect(payload).toEqual({ comment: undefined });
    });
  });

  describe('mergeExternalCostRowById', () => {
    it('updates only matched row by id', () => {
      const rows = [createRow('1'), createRow('2')];

      const result = mergeExternalCostRowById(rows, '2', { source: 'updated', costs: 300 });

      expect(result).toEqual([
        createRow('1'),
        {
          ...createRow('2'),
          source: 'updated',
          costs: 300,
        },
      ]);
    });

    it('does not change rows when id is not found', () => {
      const rows = [createRow('1'), createRow('2')];

      const result = mergeExternalCostRowById(rows, '3', { source: 'updated' });

      expect(result).toEqual(rows);
    });
  });
});
