import type {
  PromotionRow,
  UpdateWbPromotionRequestDto,
  CreateWbPromotionRequestDto,
} from '../types';
import {
  buildPromotionUpdatePayload,
  buildPromotionCreatePayload,
  getPromotionDraftErrors,
  isPromotionDraftValid,
  mergePromotionRowById,
  parseNumberOrNull,
} from '@/app/promotions/[id]/utils/upsertRow';

const createRow = (overrides: Partial<PromotionRow> = {}): PromotionRow =>
  ({
    id: '1',
    sid: null,
    srid: null,
    barcode: null,
    vendorCode: null,
    title: null,
    brand: null,
    subjectName: null,
    date: null,
    nmId: null,
    count: null,
    photoUrl: null,
    priceWithSpp: null,
    promosType: null,
    promoProductCost: null,
    promoBuyoutCost: null,
    promoTotalCost: null,
    comment: null,
    contractor: null,
    review: null,
    cashback: null,
    isReturned: null,
    spp: null,
    priceWithoutSpp: null,
    sum: null,
    ...overrides,
  }) as PromotionRow;

describe('promotions upsertRow utils', () => {
  describe('buildPromotionUpdatePayload', () => {
    it('returns only supported fields from updates', () => {
      const payload = buildPromotionUpdatePayload({
        date: '2026-03-01',
        promosType: 1,
        promoProductCost: 450,
        promoBuyoutCost: 120,
        comment: 'note',
        contractor: 'John',
        review: true,
        cashback: false,
        count: 2,
        priceWithSpp: 1500,
      } as Partial<PromotionRow>);

      expect(payload).toEqual({
        date: '2026-03-01',
        promosType: 1,
        promoProductCost: 450,
        promoBuyoutCost: 120,
        comment: 'note',
        contractor: 'John',
        review: true,
        cashback: false,
        count: 2,
        priceWithSpp: 1500,
      } satisfies UpdateWbPromotionRequestDto);
    });

    it('keeps explicit undefined values for fields present in updates', () => {
      const payload = buildPromotionUpdatePayload({ comment: undefined } as Partial<PromotionRow>);

      expect(payload).toEqual({ comment: undefined } satisfies UpdateWbPromotionRequestDto);
    });
  });

  describe('parseNumberOrNull', () => {
    it('returns undefined for empty / non-numeric input', () => {
      expect(parseNumberOrNull('')).toBeUndefined();
      expect(parseNumberOrNull('abc')).toBeUndefined();
    });

    it('extracts digits and parses number', () => {
      expect(parseNumberOrNull('12a3')).toBe(123);
      expect(parseNumberOrNull('0010')).toBe(10);
    });
  });

  describe('buildPromotionCreatePayload', () => {
    it('returns srid payload when srid is present', () => {
      const draft = createRow({
        srid: 'SRID-1',
        promosType: 1,
        promoProductCost: 450,
        promoBuyoutCost: 120,
        date: null,
        nmId: null,
        count: null,
        priceWithSpp: null,
        comment: null,
        contractor: null,
        review: true,
        cashback: false,
      });

      const payload = buildPromotionCreatePayload(draft);

      expect(payload).not.toBeNull();
      expect(payload).toEqual(
        expect.objectContaining({
          promosType: 1,
          promoProductCost: 450,
          promoBuyoutCost: 120,
          srid: 'SRID-1',
          review: true,
          cashback: false,
        }),
      );

      expect((payload as CreateWbPromotionRequestDto & { date?: unknown }).date).toBeUndefined();
    });

    it('returns date/nmId payload when srid is empty', () => {
      const draft = createRow({
        srid: '',
        promosType: 1,
        promoProductCost: 450,
        promoBuyoutCost: 120,
        date: '2026-03-10',
        nmId: 998877665,
        count: 1,
        priceWithSpp: 1500,
        comment: null,
        contractor: null,
        review: false,
        cashback: false,
      });

      const payload = buildPromotionCreatePayload(draft);

      expect(payload).toEqual(
        expect.objectContaining({
          promosType: 1,
          promoProductCost: 450,
          promoBuyoutCost: 120,
          date: '2026-03-10',
          nmId: 998877665,
          count: 1,
          priceWithSpp: 1500,
        }),
      );
      expect(payload && payload.srid).toBeUndefined();
    });

    it('returns null when required numeric fields are missing', () => {
      const draft = createRow({
        srid: '',
        promosType: null,
        promoProductCost: 450,
        promoBuyoutCost: 120,
        date: '2026-03-10',
        nmId: 998877665,
        count: 1,
        priceWithSpp: 1500,
      });

      expect(buildPromotionCreatePayload(draft)).toBeNull();
    });

    it('returns null when srid is empty but date branch required fields missing', () => {
      const draft = createRow({
        srid: '',
        promosType: 1,
        promoProductCost: 450,
        promoBuyoutCost: 120,
        date: null,
        nmId: null,
        count: null,
        priceWithSpp: null,
      });

      expect(buildPromotionCreatePayload(draft)).toBeNull();
    });
  });

  describe('isPromotionDraftValid', () => {
    it('is false for null draft', () => {
      expect(isPromotionDraftValid(null)).toBe(false);
    });

    it('is true for a valid srid branch draft', () => {
      const draft = createRow({
        srid: 'SRID-1',
        promosType: 1,
        promoProductCost: 450,
        promoBuyoutCost: 120,
      });

      expect(isPromotionDraftValid(draft)).toBe(true);
    });
  });

  describe('getPromotionDraftErrors', () => {
    it('returns no errors while required hints are hidden', () => {
      expect(getPromotionDraftErrors(createRow(), false)).toEqual({
        srid: false,
        date: false,
        nmId: false,
        count: false,
        priceWithSpp: false,
        promosType: false,
        promoProductCost: false,
        promoBuyoutCost: false,
      });
    });

    it('highlights srid and required fields when draft is empty', () => {
      expect(getPromotionDraftErrors(createRow(), true)).toEqual({
        srid: true,
        date: true,
        nmId: true,
        count: true,
        priceWithSpp: true,
        promosType: true,
        promoProductCost: true,
        promoBuyoutCost: true,
      });
    });

    it('turns off srid error when user fills manual branch', () => {
      const draft = createRow({
        date: '2026-03-10',
        promosType: 1,
        promoProductCost: 450,
        promoBuyoutCost: 120,
      });

      expect(getPromotionDraftErrors(draft, true)).toEqual({
        srid: false,
        date: false,
        nmId: true,
        count: true,
        priceWithSpp: true,
        promosType: false,
        promoProductCost: false,
        promoBuyoutCost: false,
      });
    });
  });

  describe('mergePromotionRowById', () => {
    it('updates only matched row by id', () => {
      const row1 = createRow({ id: '1', comment: 'a' });
      const row2 = createRow({ id: '2', comment: 'b' });

      const result = mergePromotionRowById([row1, row2], '2', { comment: 'updated' });

      expect(result).toEqual([row1, { ...row2, comment: 'updated' }]);
    });

    it('does not change rows when id is not found', () => {
      const row1 = createRow({ id: '1', comment: 'a' });
      const row2 = createRow({ id: '2', comment: 'b' });
      const rows = [row1, row2];

      const result = mergePromotionRowById(rows, '3', { comment: 'updated' });

      expect(result).toEqual(rows);
    });
  });
});
