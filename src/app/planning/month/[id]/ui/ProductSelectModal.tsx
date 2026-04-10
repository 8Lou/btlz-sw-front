'use client';

import React, { useEffect, useRef } from 'react';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import SearchIcon from '@/icons/SearchIcon';
import ImageXIcon from '@/icons/ImageXIcon';
import { ImageCell } from '@/components/table/TableBody';
import { useProductSelect } from '../hooks/useProductSelect';
import styles from './ProductSelectModal.module.scss';
import type { ProductSelectItem, ProductSelectMode } from '@/shared/ui/product-select/types';

interface ProductSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: ProductSelectItem[];
  selectedProductIds: number[];
  mode?: ProductSelectMode;
  onApply: (selectedIds: number[]) => void;
  onSelectionChange?: (selectedIds: number[]) => void;
  showActions?: boolean;
}

export default function ProductSelectModal({
  isOpen,
  onClose,
  items,
  selectedProductIds: initialSelectedIds,
  mode = 'multi',
  onApply,
  onSelectionChange,
  showActions = true,
}: ProductSelectModalProps) {
  const productsListRef = useRef<HTMLDivElement>(null);

  const {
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
  } = useProductSelect({
    products: items,
    initialSelectedIds,
    isOpen,
    mode,
    onApply,
    onClose,
    onSelectionChange,
  });

  const isMultiSelect = mode === 'multi';

  useEffect(() => {
    if (isOpen && productsListRef.current) {
      productsListRef.current.scrollTop = 0;
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className={styles.popoverContent}>
      <div className={styles.searchWrapper}>
        <div className={styles.searchInput}>
          <SearchIcon width={16} height={16} />
          <input
            autoFocus={true}
            placeholder="Поиск"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              flex: 1,
              fontSize: '14px',
              color: 'var(--color-gray-700)',
            }}
          />
        </div>
      </div>

      <div ref={productsListRef} className={styles.productsList}>
        {filteredProducts.length === 0 ? (
          <div className={styles.emptyState}>
            {searchValue.trim() ? 'Товары не найдены' : 'Нет доступных товаров'}
          </div>
        ) : (
          filteredProducts.map((product) => {
            const productId = Number(product.nmId);
            const isSelected = selectedProductIds.includes(productId);

            return (
              <div
                key={product.nmId}
                className={`${styles.productItem} ${isSelected ? styles.selected : ''}`}
                onClick={() => handleToggleProduct(productId)}
              >
                <div className={styles.productImage}>
                  {product.basket ? (
                    <ImageCell imageUrl={product.basket} width={30} height={40} />
                  ) : (
                    <div className={styles.noImage}>
                      <ImageXIcon />
                    </div>
                  )}
                </div>
                <div className={styles.productInfo}>
                  <div className={styles.productTitle}>{product.title}</div>
                  <div className={styles.productCode}>
                    {product.nmId} / {product.vendorCode}
                  </div>
                </div>
                {isMultiSelect && (
                  <div className={styles.checkbox} onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      size="md"
                      checked={isSelected}
                      onChange={() => handleToggleProduct(productId)}
                      variant="light"
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {isMultiSelect && filteredProducts.length > 0 && (
        <div className={styles.selectAllWrapper}>
          <div className={styles.selectAll} onClick={handleSelectAll}>
            <div className={styles.selectAllCheckbox}>
              <Checkbox
                size="sm"
                checked={isAllSelected}
                indeterminate={isIndeterminate}
                onChange={handleSelectAll}
              />
            </div>
            <span className={styles.selectAllText}>Выбрать все</span>
          </div>
        </div>
      )}

      {showActions && (
        <div className={styles.actions}>
          <div className={styles.actionsButtons}>
            <button type="button" className={styles.applyButton} onClick={handleApply}>
              <span className={styles.applyButtonText}>Применить</span>
            </button>
            <button type="button" className={styles.resetButton} onClick={handleReset}>
              <span className={styles.resetButtonText}>Сбросить</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
