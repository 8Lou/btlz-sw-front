import { act, renderHook, waitFor } from '@testing-library/react';
import { getWbCardsFilterTrackedSummary, updateWbCardsFilterTracked } from '@/api';
import { useActiveSku } from './useActiveSku';

const mockHandleRequestError = jest.fn();

jest.mock('@/api', () => ({
  getWbCardsFilterTrackedSummary: jest.fn(),
  updateWbCardsFilterTracked: jest.fn(),
}));

jest.mock('@/hooks/useRequestErrorToast', () => ({
  useRequestErrorToast: () => mockHandleRequestError,
}));

const summary = {
  cabinets: [{ sid: 'cab-1', name: 'Кабинет 1', totalSkuCount: 2, activeCount: 1 }],
  workspaceTotal: { totalSkuCount: 2, activeCount: 1 },
};

describe('useActiveSku', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getWbCardsFilterTrackedSummary as jest.Mock).mockResolvedValue(summary);
  });

  it('loads active SKU summary on mount', async () => {
    const patchRow = jest.fn();

    const { result } = renderHook(() => useActiveSku({ workspaceId: 7, patchRow }));

    await waitFor(() => expect(result.current.isLoadingSummary).toBe(false));

    expect(getWbCardsFilterTrackedSummary).toHaveBeenCalledWith(7);
    expect(result.current.summary).toEqual(summary);
    expect(result.current.cabinets).toEqual(summary.cabinets);
  });

  it('tracks draft toggles and cancels them with original state rollback', async () => {
    const patchRow = jest.fn();

    const { result } = renderHook(() => useActiveSku({ workspaceId: 7, patchRow }));

    await waitFor(() => expect(result.current.isLoadingSummary).toBe(false));

    act(() => {
      result.current.toggleActiveSkuRow(
        { sid: 'cab-1', nmId: 101, isActive: false },
        true,
      );
    });

    expect(result.current.dirtyCount).toBe(1);
    expect(patchRow).toHaveBeenLastCalledWith(101, { isActive: true }, 'cab-1');

    act(() => {
      result.current.cancelActiveSkuChanges();
    });

    expect(result.current.dirtyCount).toBe(0);
    expect(patchRow).toHaveBeenLastCalledWith(101, { isActive: false }, 'cab-1');
  });

  it('saves table draft changes and rolls skipped items back', async () => {
    const patchRow = jest.fn();

    (updateWbCardsFilterTracked as jest.Mock).mockResolvedValue({
      applied: [{ sid: 'cab-1', nmId: 101, isActive: true }],
      skipped: [{ sid: 'cab-1', nmId: 102, reason: 'SKU_NOT_FOUND' }],
      summary,
    });

    const { result } = renderHook(() => useActiveSku({ workspaceId: 7, patchRow }));

    await waitFor(() => expect(result.current.isLoadingSummary).toBe(false));

    act(() => {
      result.current.toggleActiveSkuRow(
        { sid: 'cab-1', nmId: 101, isActive: false },
        true,
      );
      result.current.toggleActiveSkuRow(
        { sid: 'cab-1', nmId: 102, isActive: true },
        false,
      );
    });

    await act(async () => {
      const saveResult = await result.current.saveActiveSkuChanges();

      expect(saveResult).toEqual({
        applied: 1,
        skipped: [{ sid: 'cab-1', nmId: 102, reason: 'SKU_NOT_FOUND' }],
        cabinets: summary.cabinets,
      });
    });

    expect(updateWbCardsFilterTracked).toHaveBeenCalledWith(7, {
      items: [
        { sid: 'cab-1', nmId: 101, isActive: true },
        { sid: 'cab-1', nmId: 102, isActive: false },
      ],
    });
    expect(patchRow).toHaveBeenCalledWith(101, { isActive: true }, 'cab-1');
    expect(patchRow).toHaveBeenCalledWith(102, { isActive: true }, 'cab-1');
    expect(result.current.dirtyCount).toBe(0);
  });

  it('saves direct active SKU items and clears matching drafts', async () => {
    const patchRow = jest.fn();

    (updateWbCardsFilterTracked as jest.Mock).mockResolvedValue({
      applied: [{ sid: 'cab-1', nmId: 101, isActive: true }],
      skipped: [],
      summary,
    });

    const { result } = renderHook(() => useActiveSku({ workspaceId: 7, patchRow }));

    await waitFor(() => expect(result.current.isLoadingSummary).toBe(false));

    act(() => {
      result.current.toggleActiveSkuRow(
        { sid: 'cab-1', nmId: 101, isActive: false },
        true,
      );
    });

    await act(async () => {
      await result.current.saveActiveSkuItems([{ sid: 'cab-1', nmId: 101, isActive: true }]);
    });

    expect(updateWbCardsFilterTracked).toHaveBeenCalledWith(7, {
      items: [{ sid: 'cab-1', nmId: 101, isActive: true }],
    });
    expect(result.current.dirtyCount).toBe(0);
  });
});
