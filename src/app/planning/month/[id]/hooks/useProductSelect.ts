import { useState, useEffect, useMemo, useCallback } from 'react';
import type { ProductSelectItem, ProductSelectMode } from '@/shared/ui/product-select/types';

function filterProductsBySearch(
  products: ProductSelectItem[],
  searchValue: string,
): ProductSelectItem[] {
  if (!searchValue.trim()) return products;

  const searchLower = searchValue.toLowerCase();

  return products.filter(
    (product) =>
      product.title.toLowerCase().includes(searchLower) ||
      product.vendorCode.toLowerCase().includes(searchLower) ||
      product.nmId.toLowerCase().includes(searchLower) ||
      product.brand.toLowerCase().includes(searchLower),
  );
}

interface UseProductSelectParams {
  products: ProductSelectItem[];
  initialSelectedIds: number[];
  isOpen: boolean;
  mode?: ProductSelectMode;
  onApply: (selectedIds: number[]) => void;
  onClose: () => void;
  onSelectionChange?: (selectedIds: number[]) => void;
}

export function useProductSelect({
  products,
  initialSelectedIds,
  isOpen,
  mode = 'multi',
  onApply,
  onClose,
  onSelectionChange,
}: UseProductSelectParams) {
  const [searchValue, setSearchValue] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>(initialSelectedIds);

  useEffect(() => {
    setSelectedProductIds(initialSelectedIds);

    if (isOpen) setSearchValue('');
  }, [initialSelectedIds, isOpen]);

  const filteredProducts = useMemo(
    () => filterProductsBySearch(products, searchValue),
    [products, searchValue],
  );

  const handleToggleProduct = useCallback(
    (productId: number) => {
      if (mode === 'single') {
        const nextSelectedIds = [productId];

        setSelectedProductIds(nextSelectedIds);
        onSelectionChange?.(nextSelectedIds);

        return;
      }

      setSelectedProductIds((prev) => {
        const nextSelectedIds = prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];

        onSelectionChange?.(nextSelectedIds);

        return nextSelectedIds;
      });
    },
    [mode, onSelectionChange],
  );

  const handleSelectAll = useCallback(() => {
    if (mode === 'single') return;

    const allIds = filteredProducts.map((p) => Number(p.nmId));

    setSelectedProductIds((prev) => {
      const allSelected = allIds.every((id) => prev.includes(id));

      const nextSelectedIds = allSelected
        ? prev.filter((id) => !allIds.includes(id))
        : [...new Set([...prev, ...allIds])];

      onSelectionChange?.(nextSelectedIds);

      return nextSelectedIds;
    });
  }, [filteredProducts, mode, onSelectionChange]);

  const handleApply = useCallback(() => {
    onApply(selectedProductIds);
    onClose();
  }, [selectedProductIds, onApply, onClose]);

  const handleReset = useCallback(() => {
    if (mode === 'single') {
      setSelectedProductIds([]);
      onSelectionChange?.([]);
      onApply([]);
      onClose();

      return;
    }

    setSelectedProductIds([]);
    onSelectionChange?.([]);
  }, [mode, onApply, onClose, onSelectionChange]);

  const isAllSelected = useMemo(() => {
    if (mode === 'single') return false;

    if (filteredProducts.length === 0) return false;

    return filteredProducts.every((product) => selectedProductIds.includes(Number(product.nmId)));
  }, [filteredProducts, mode, selectedProductIds]);

  const selectedCount = filteredProducts.filter((p) =>
    selectedProductIds.includes(Number(p.nmId)),
  ).length;
  const isIndeterminate =
    mode === 'multi' && selectedCount > 0 && selectedCount < filteredProducts.length;

  return {
    searchValue,
    setSearchValue,
    selectedProductIds,
    filteredProducts,
    isAllSelected,
    isIndeterminate,
    handleToggleProduct,
    handleSelectAll,
    handleApply,
    handleReset,
  };
}
