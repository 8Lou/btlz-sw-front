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
}

export function useProductSelect({
  products,
  initialSelectedIds,
  isOpen,
  mode = 'multi',
  onApply,
  onClose,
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
        onApply(nextSelectedIds);
        onClose();
        return;
      }

      setSelectedProductIds((prev) =>
        prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
      );
    },
    [mode, onApply, onClose, selectedProductIds],
  );

  const handleSelectAll = useCallback(() => {
    if (mode === 'single') return;

    const allIds = filteredProducts.map((p) => Number(p.nmId));
    const allSelected = allIds.every((id) => selectedProductIds.includes(id));

    setSelectedProductIds((prev) =>
      allSelected ? prev.filter((id) => !allIds.includes(id)) : [...new Set([...prev, ...allIds])],
    );
  }, [filteredProducts, mode, selectedProductIds]);

  const handleApply = useCallback(() => {
    onApply(selectedProductIds);
    onClose();
  }, [selectedProductIds, onApply, onClose]);

  const handleReset = useCallback(() => {
    if (mode === 'single') {
      setSelectedProductIds([]);
      onApply([]);
      onClose();
      return;
    }

    setSelectedProductIds([]);
  }, [mode, onApply, onClose]);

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
