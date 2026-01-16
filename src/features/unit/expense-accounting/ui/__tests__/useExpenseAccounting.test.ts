/* eslint-disable @typescript-eslint/no-explicit-any */
import { act, renderHook } from '@testing-library/react';
import { useCreateExpenseAccounting, useDeleteExpenseAccounting, useExpenseAccountingDetail } from '../../api/barcodes.hooks';
import type { ProductOption } from '../../model/types';
import { useExpenseAccounting } from '../useExpenseAccounting';

jest.mock('../../api/barcodes.hooks');

const mockOptions: ProductOption[] = [
  { barcode: '1234567890', techSize: '42' },
  { barcode: '0987654321', techSize: '44' },
];

describe('useExpenseAccounting', () => {
  const mockUseExpenseAccountingDetail = useExpenseAccountingDetail as jest.MockedFunction<typeof useExpenseAccountingDetail>;
  const mockUseCreateExpenseAccounting = useCreateExpenseAccounting as jest.MockedFunction<typeof useCreateExpenseAccounting>;
  const mockUseDeleteExpenseAccounting = useDeleteExpenseAccounting as jest.MockedFunction<typeof useDeleteExpenseAccounting>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockUseExpenseAccountingDetail.mockReturnValue({
      data: null,
      isLoading: false,
    } as any);

    mockUseCreateExpenseAccounting.mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue(undefined),
    } as any);

    mockUseDeleteExpenseAccounting.mockReturnValue({
      mutate: jest.fn(),
    } as any);
  });

  it('returns initial data structure', () => {
    const { result } = renderHook(() => 
      useExpenseAccounting(1, 12345, mockOptions)
    );

    expect(result.current.data).toEqual({
      options: mockOptions,
      records: [],
    });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.errors).toEqual({});
    expect(result.current.occupiedDates).toEqual([]);
    expect(result.current.hasDraftChanges).toBe(false);
  });

  it('adds draft record with empty values', () => {
    const { result } = renderHook(() => 
      useExpenseAccounting(1, 12345, mockOptions)
    );

    const testDate = new Date('2024-01-16');
    
    act(() => {
      result.current.handleAddRecord(testDate);
    });

    expect(result.current.data.records).toHaveLength(1);
    expect(result.current.hasDraftChanges).toBe(true);
    
    const draftRecord = result.current.data.records[0];
    expect(draftRecord.isSaved).toBe(false);
    expect(draftRecord.items).toHaveLength(2);
    expect(draftRecord.items[0].sebesRub).toBeNull();
    expect(draftRecord.items[0].markirovkaRub).toBeNull();
    expect(draftRecord.items[0].additionalCosts).toBeNull();
  });

  it('updates cost in draft record', () => {
    const { result } = renderHook(() => 
      useExpenseAccounting(1, 12345, mockOptions)
    );

    const testDate = new Date('2024-01-16');
    
    act(() => {
      result.current.handleAddRecord(testDate);
    });

    act(() => {
      result.current.handleUpdateCost(testDate, '1234567890', 'sebesRub', 150);
    });

    const draftRecord = result.current.data.records[0];
    const updatedItem = draftRecord.items.find(item => item.barcode === '1234567890');
    expect(updatedItem?.sebesRub).toBe(150);
  });

  it('validates record before saving and shows error if empty', async () => {
    const mockMutateAsync = jest.fn().mockResolvedValue(undefined);
    mockUseCreateExpenseAccounting.mockReturnValue({
      mutateAsync: mockMutateAsync,
    } as any);

    const { result } = renderHook(() => 
      useExpenseAccounting(1, 12345, mockOptions)
    );

    const testDate = new Date('2024-01-16');
    
    act(() => {
      result.current.handleAddRecord(testDate);
    });

    await act(async () => {
      await result.current.handleCreateRecord(testDate);
    });

    expect(result.current.errors[testDate.getTime()]).toContain('Нужно заполнить хотя бы одно поле');
    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it('cancels draft record', () => {
    const { result } = renderHook(() => 
      useExpenseAccounting(1, 12345, mockOptions)
    );

    const testDate = new Date('2024-01-16');
    
    act(() => {
      result.current.handleAddRecord(testDate);
    });

    expect(result.current.data.records).toHaveLength(1);
    
    act(() => {
      result.current.handleCancelAddingRecord(testDate);
    });

    expect(result.current.data.records).toHaveLength(0);
  });

  it('handles occupied dates from server data', () => {
    const serverData = {
      occupiedDates: ['2024-01-15', '2024-01-16'],
      items: []
    };

    mockUseExpenseAccountingDetail.mockReturnValue({
      data: serverData,
      isLoading: false,
    } as any);

    const { result } = renderHook(() => 
      useExpenseAccounting(1, 12345, mockOptions)
    );

    expect(result.current.occupiedDates).toHaveLength(2);
  });
});