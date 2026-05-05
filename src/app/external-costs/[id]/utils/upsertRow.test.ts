import type { ExternalCostRow } from '@/app/external-costs/[id]/types';
import {
  buildExternalCostUpdatePayload,
  getExternalCostDraftErrors,
  isExternalCostDraftValid,
  mergeExternalCostRowById,
} from './upsertRow';

const createRow = (id: string, overrides: Partial<ExternalCostRow> = {}): ExternalCostRow => ({
  id,
  nmId: Number(id),
  title: `row-${id}`,
  vendorCode: null,
  source: 'source',
  dateIntegration: '2026-01-01',
  dateEnd: '2026-01-31',
  costs: 100,
  comment: null,
  sid: null,
  ...overrides,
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

  describe('isExternalCostDraftValid', () => {
    it('returns false for null draft', () => {
      expect(isExternalCostDraftValid(null)).toBe(false);
    });

    it('returns true for fully filled valid draft', () => {
      expect(isExternalCostDraftValid(createRow('1'))).toBe(true);
    });

    it('returns false when required fields are missing', () => {
      expect(
        isExternalCostDraftValid(
          createRow('1', {
            nmId: null,
            source: '',
            dateIntegration: '',
            dateEnd: '',
            costs: null,
          }),
        ),
      ).toBe(false);
    });
  });

  describe('getExternalCostDraftErrors', () => {
    it('returns no errors while required hints are hidden', () => {
      expect(getExternalCostDraftErrors(createRow('1'), false)).toEqual({
        nmId: false,
        source: false,
        dateIntegration: false,
        dateEnd: false,
        costs: false,
      });
    });

    it('highlights all required fields for empty draft', () => {
      const emptyDraft: ExternalCostRow = {
        id: 'draft',
        nmId: null,
        title: null,
        vendorCode: null,
        source: '',
        dateIntegration: '',
        dateEnd: '',
        costs: null,
        comment: null,
        sid: null,
      };

      expect(getExternalCostDraftErrors(emptyDraft, true)).toEqual({
        nmId: true,
        source: true,
        dateIntegration: true,
        dateEnd: true,
        costs: true,
      });
    });

    it('turns off error for each required field after filling', () => {
      expect(
        getExternalCostDraftErrors(
          createRow('1', {
            source: 'filled-source',
            dateIntegration: '2026-02-01',
            dateEnd: '',
            costs: null,
          }),
          true,
        ),
      ).toEqual({
        nmId: false,
        source: false,
        dateIntegration: false,
        dateEnd: true,
        costs: true,
      });
    });
  });
});
