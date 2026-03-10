import { renderHook, act } from '@testing-library/react';
import { useProductSelect } from './useProductSelect';
import { defaultRowData } from '../ui/cells/__tests__/monthlyPlanningRowFixtures';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

const createProduct = (overrides: Partial<MonthlyPlanningRow>): MonthlyPlanningRow => ({
  ...defaultRowData,
  ...overrides,
});

const products = [
  createProduct({ nmId: 1, productTitle: 'Apple', vendorCode: 'V1' }),
  createProduct({ nmId: 2, productTitle: 'Banana', vendorCode: 'V2' }),
];

describe('useProductSelect', () => {
  const onApply = jest.fn();
  const onClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('initializes selection and filters by search', () => {
    const selectedIds = [1];
    const { result } = renderHook(() =>
      useProductSelect({
        products,
        initialSelectedIds: selectedIds,
        isOpen: true,
        onApply,
        onClose,
      }),
    );
    expect(result.current.selectedProductIds).toEqual([1]);
    act(() => result.current.setSearchValue('Apple'));
    expect(result.current.filteredProducts).toHaveLength(1);
  });

  it('handleApply calls onApply and onClose', () => {
    const selectedIds = [2];
    const { result } = renderHook(() =>
      useProductSelect({
        products,
        initialSelectedIds: selectedIds,
        isOpen: true,
        onApply,
        onClose,
      }),
    );
    act(() => result.current.handleApply());
    expect(onApply).toHaveBeenCalledWith([2]);
    expect(onClose).toHaveBeenCalled();
  });

  it('handleReset clears selection', () => {
    const selectedIds = [1];
    const { result } = renderHook(() =>
      useProductSelect({
        products,
        initialSelectedIds: selectedIds,
        isOpen: true,
        onApply,
        onClose,
      }),
    );
    act(() => result.current.handleReset());
    expect(result.current.selectedProductIds).toEqual([]);
  });
});
