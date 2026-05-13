import { renderHook, act } from '@testing-library/react';
import { useProductSelect } from './useProductSelect';
import type { ProductSelectItem } from '@/shared/ui/product-select/types';

const createProduct = (overrides: Partial<ProductSelectItem>): ProductSelectItem => ({
  nmId: '1',
  title: 'Default product',
  vendorCode: 'DEFAULT',
  brand: 'Default brand',
  basket: '',
  ...overrides,
});

const products = [
  createProduct({ nmId: '1', title: 'Apple', vendorCode: 'V1' }),
  createProduct({ nmId: '2', title: 'Banana', vendorCode: 'V2' }),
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
