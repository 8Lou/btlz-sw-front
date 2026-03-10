import { useState, useEffect, useMemo, useCallback } from 'react';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

function filterProductsBySearch(
  products: MonthlyPlanningRow[],
  searchValue: string,
): MonthlyPlanningRow[] {
  if (!searchValue.trim()) return products;
  const searchLower = searchValue.toLowerCase();
  return products.filter(
    (product) =>
      product.productTitle?.toLowerCase().includes(searchLower) ||
      product.vendorCode?.toLowerCase().includes(searchLower) ||
      product.nmId.toString().includes(searchLower),
  );
}

interface UseProductSelectParams {
  products: MonthlyPlanningRow[];
  initialSelectedIds: number[];
  isOpen: boolean;
  onApply: (selectedIds: number[]) => void;
  onClose: () => void;
}

export function useProductSelect({
  products,
  initialSelectedIds,
  isOpen,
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

  const handleToggleProduct = useCallback((productId: number) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    const allIds = filteredProducts.map((p) => p.nmId);
    const allSelected = allIds.every((id) => selectedProductIds.includes(id));

    setSelectedProductIds((prev) =>
      allSelected ? prev.filter((id) => !allIds.includes(id)) : [...new Set([...prev, ...allIds])],
    );
  }, [filteredProducts, selectedProductIds]);

  const handleApply = useCallback(() => {
    onApply(selectedProductIds);
    onClose();
  }, [selectedProductIds, onApply, onClose]);

  const handleReset = useCallback(() => setSelectedProductIds([]), []);

  const isAllSelected = useMemo(() => {
    if (filteredProducts.length === 0) return false;
    return filteredProducts.every((product) => selectedProductIds.includes(product.nmId));
  }, [filteredProducts, selectedProductIds]);

  const selectedCount = filteredProducts.filter((p) => selectedProductIds.includes(p.nmId)).length;
  const isIndeterminate = selectedCount > 0 && selectedCount < filteredProducts.length;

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
