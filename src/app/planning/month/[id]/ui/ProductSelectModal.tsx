'use client';

import React, { useEffect, useRef } from 'react';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import SearchIcon from '@/icons/SearchIcon';
import ImageXIcon from '@/icons/ImageXIcon';
import { ImageCell } from '@/components/table/TableBody';
import { useProductSelect } from '../hooks/useProductSelect';
import styles from './ProductSelectModal.module.scss';
import { PRODUCT_IMAGE_URL_SUFFIX } from '@/shared/consts/productImage';
import { MonthlyPlanningRow } from '@/app/planning/month/[id]/model';

interface ProductSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: MonthlyPlanningRow[];
  selectedProductIds: number[];
  onApply: (selectedIds: number[]) => void;
}

export default function ProductSelectModal({
  isOpen,
  onClose,
  products,
  selectedProductIds: initialSelectedIds,
  onApply,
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
  } = useProductSelect({ products, initialSelectedIds, isOpen, onApply, onClose });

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
              color: '#4B5675',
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
            const isSelected = selectedProductIds.includes(product.nm_id);
            const imageUrl = product.product_image_url || '';
            const productCode = product.product_description || `${product.nm_id}`;

            return (
              <div
                key={product.nm_id}
                className={`${styles.productItem} ${isSelected ? styles.selected : ''}`}
                onClick={() => handleToggleProduct(product.nm_id)}
              >
                <div className={styles.productImage}>
                  {imageUrl ? (
                    <ImageCell
                      imageUrl={imageUrl + PRODUCT_IMAGE_URL_SUFFIX}
                      width={30}
                      height={40}
                    />
                  ) : (
                    <div className={styles.noImage}>
                      <ImageXIcon />
                    </div>
                  )}
                </div>
                <div className={styles.productInfo}>
                  <div className={styles.productTitle}>{product.product_title || ''}</div>
                  <div className={styles.productCode}>
                    {product.nm_id} / {productCode}
                  </div>
                </div>
                <div
                  className={styles.checkbox}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    size="md"
                    checked={isSelected}
                    onChange={() => handleToggleProduct(product.nm_id)}
                    variant="light"
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {filteredProducts.length > 0 && (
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

      <div className={styles.actions}>
        <div className={styles.actionsButtons}>
          <button className={styles.applyButton} onClick={handleApply}>
            <span className={styles.applyButtonText}>Применить</span>
          </button>
          <button className={styles.resetButton} onClick={handleReset}>
            <span className={styles.resetButtonText}>Сбросить</span>
          </button>
        </div>
      </div>
    </div>
  );
}
