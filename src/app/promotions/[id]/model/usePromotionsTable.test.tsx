import { act, renderHook } from '@testing-library/react';
import { waitFor } from '@testing-library/react';

import type { CreateWbPromotionRequestDto, PromotionRow } from '../types';
import { usePromotionsTable } from './usePromotionsTable';

const mockShowToast = jest.fn();
let consoleErrorSpy: jest.SpyInstance;

jest.mock('@/app/promotions/[id]/api/promotions.api', () => ({
  getPromotions: jest.fn(),
  createPromotion: jest.fn(),
  updatePromotion: jest.fn(),
  deletePromotion: jest.fn(),
}));

jest.mock('@/contexts/ToastContext/ToastContext', () => ({
  useToast: () => ({
    showToast: mockShowToast,
  }),
}));

import {
  createPromotion,
  deletePromotion,
  getPromotions,
  updatePromotion,
} from '@/app/promotions/[id]/api/promotions.api';

const createRow = (id: string, overrides: Partial<PromotionRow> = {}): PromotionRow =>
  ({
    id,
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

describe('usePromotionsTable', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockShowToast.mockClear();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('loads promotions on mount', async () => {
    (getPromotions as jest.Mock).mockResolvedValueOnce({
      items: [createRow('1')],
    });

    const { result } = renderHook(() => usePromotionsTable(123));

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(getPromotions).toHaveBeenCalledWith(123);
    expect(result.current.tableData).toEqual([createRow('1')]);
  });

  it('confirms draft row without srid (date branch)', async () => {
    (getPromotions as jest.Mock)
      .mockResolvedValueOnce({ items: [] })
      .mockResolvedValueOnce({ items: [createRow('server-row')] });
    (createPromotion as jest.Mock).mockResolvedValueOnce({ item: createRow('server-row') });

    const { result } = renderHook(() => usePromotionsTable(123));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.createDraftRow();
    });

    act(() => {
      result.current.changeDraftRow({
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
    });

    await act(async () => {
      await result.current.confirmDraftRow();
    });

    const payload = (createPromotion as jest.Mock).mock.calls[0][1] as CreateWbPromotionRequestDto;

    expect(createPromotion).toHaveBeenCalledWith(123, expect.any(Object));
    expect(payload).toMatchObject({
      promosType: 1,
      promoProductCost: 450,
      promoBuyoutCost: 120,
      date: '2026-03-10',
      nmId: 998877665,
      count: 1,
      priceWithSpp: 1500,
    });
    expect('srid' in payload).toBe(false);

    expect(result.current.draftRow).toBeNull();
    expect(getPromotions).toHaveBeenCalledTimes(2);
  });

  it('confirms draft row with srid (srid branch)', async () => {
    (getPromotions as jest.Mock)
      .mockResolvedValueOnce({ items: [] })
      .mockResolvedValueOnce({ items: [createRow('server-row')] });
    (createPromotion as jest.Mock).mockResolvedValueOnce({ item: createRow('server-row') });

    const { result } = renderHook(() => usePromotionsTable(123));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.createDraftRow();
    });

    act(() => {
      result.current.changeDraftRow({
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
        review: false,
        cashback: false,
      });
    });

    await act(async () => {
      await result.current.confirmDraftRow();
    });

    const payload = (createPromotion as jest.Mock).mock.calls[0][1];

    expect(payload).toMatchObject({
      promosType: 1,
      promoProductCost: 450,
      promoBuyoutCost: 120,
      srid: 'SRID-1',
    });
    expect('date' in payload).toBe(false);
    expect('nmId' in payload).toBe(false);
    expect('count' in payload).toBe(false);
    expect('priceWithSpp' in payload).toBe(false);

    expect(result.current.draftRow).toBeNull();
    expect(getPromotions).toHaveBeenCalledTimes(2);
  });

  it('upsertRow merges server response into local table state', async () => {
    const initial = createRow('1', { comment: null });

    (getPromotions as jest.Mock).mockResolvedValueOnce({ items: [initial] });
    (updatePromotion as jest.Mock).mockResolvedValueOnce({
      item: createRow('1', { comment: 'from-server' }),
    });

    const { result } = renderHook(() => usePromotionsTable(123));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.upsertRow(initial, { comment: 'patched' });
    });

    expect(updatePromotion).toHaveBeenCalledWith(
      '1',
      123,
      expect.objectContaining({ comment: 'patched' }),
    );
    expect(result.current.tableData).toEqual([createRow('1', { comment: 'from-server' })]);
  });

  it('deleteRow removes row from local state on success', async () => {
    const row1 = createRow('1', { comment: 'a' });
    const row2 = createRow('2', { comment: 'b' });

    (getPromotions as jest.Mock).mockResolvedValueOnce({ items: [row1, row2] });
    (deletePromotion as jest.Mock).mockResolvedValueOnce({ success: true });

    const { result } = renderHook(() => usePromotionsTable(123));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.deleteRow(row1);
    });

    expect(deletePromotion).toHaveBeenCalledWith(123, '1');
    expect(result.current.tableData).toEqual([row2]);
  });

  it('shows backend message when promotions request fails', async () => {
    (getPromotions as jest.Mock).mockRejectedValueOnce(new Error('Ошибка бэка'));

    const { result } = renderHook(() => usePromotionsTable(123));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.tableData).toEqual([]);
    expect(mockShowToast).toHaveBeenCalledWith('Ошибка бэка', 'error');
  });

  it('shows backend message when row update fails', async () => {
    const initial = createRow('1', { comment: 'before' });

    (getPromotions as jest.Mock).mockResolvedValueOnce({ items: [initial] });
    (updatePromotion as jest.Mock).mockRejectedValueOnce(new Error('Нельзя изменить запись'));

    const { result } = renderHook(() => usePromotionsTable(123));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.upsertRow(initial, { comment: 'after' });
    });

    expect(mockShowToast).toHaveBeenCalledWith('Нельзя изменить запись', 'error');
    expect(result.current.tableData).toEqual([initial]);
  });
});
