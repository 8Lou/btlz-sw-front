'use client';

import React, { useState, useMemo, useRef, useCallback } from 'react';
import { ImageCell } from '@/components/table/TableBody';
import ImageXIcon from '@/icons/ImageXIcon';
import DownIcon from '@/icons/DownIcon';
import { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import styles from './ProductCell.module.scss';
import ProductSelectModal from '../ProductSelectModal';
import { useTableData } from '../../context/TableDataContext';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import { PopoverRef } from '@/shared/ui/popover/types';
import type { ProductSelectItem } from '@/shared/ui/product-select/types';

function getProductImageUrl(
  product: MonthlyPlanningRow & { imageUrl?: string; product_image_url?: string },
): string {
  return product.productImageUrl || product.imageUrl || product.product_image_url || '';
}

export default function ProductCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  const data = row.original;
  const imageUrl = data.productImageUrl || '';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const popoverRef = useRef<PopoverRef>(null);
  const { allProducts = [], setFilters, filters } = useTableData();

  const handleClose = useCallback(() => {
    setIsModalOpen(false);
    popoverRef.current?.hide();
  }, []);

  const handleApply = useCallback(
    (selectedIds: number[]) => {
      if (setFilters) {
        setFilters((prev) => ({
          ...prev,
          nmId: selectedIds.length > 0 ? selectedIds.map(String) : [],
        }));
      }
      handleClose();
    },
    [setFilters, handleClose],
  );

  const availableProducts = useMemo(() => {
    return allProducts.map<ProductSelectItem>((product) => ({
      nmId: String(product.nmId),
      title: product.productTitle || '',
      vendorCode: product.vendorCode || String(product.nmId),
      brand: '',
      basket: getProductImageUrl(product),
    }));
  }, [allProducts]);

  const handleVisibleChange = useCallback((visible: boolean) => {
    setIsModalOpen(visible);
  }, []);

  const currentSelectedIds = useMemo(() => {
    if (!filters?.nmId || filters.nmId.length === 0) {
      return [];
    }
    return filters.nmId.map(Number).filter((id) => !isNaN(id));
  }, [filters]);

  const productTitle = data.productTitle || '';
  const skuLine = `${data.nmId ?? ''} / ${data.vendorCode ?? ''}`;

  return (
    <Popover
      ref={popoverRef}
      trigger="click"
      placement="bottomLeft"
      offset={8}
      visible={isModalOpen}
      onVisibleChange={handleVisibleChange}
      className={styles.popoverWrapper}
      clickOutSideClb={handleClose}
      content={
        <ProductSelectModal
          isOpen={isModalOpen}
          onClose={handleClose}
          items={availableProducts}
          selectedProductIds={currentSelectedIds}
          onApply={handleApply}
        />
      }
    >
      <div
        data-skip-table-cell-selection
        className={`${styles.item} ${isModalOpen ? styles.highlighted : ''}`}
      >
        <div className={styles.main}>
          <div className={styles.left}>
            {imageUrl ? (
              <ImageCell imageUrl={imageUrl} width={32} height={32} />
            ) : (
              <div className={styles.noImage}>
                <ImageXIcon />
              </div>
            )}
          </div>
          <div className={styles.right}>
            <div className={styles.title} title={productTitle || undefined}>
              {productTitle}
            </div>
            <div className={styles.text} title={skuLine.trim() ? skuLine : undefined}>
              {skuLine}
            </div>
          </div>
        </div>
        <DownIcon className="w-3 h-3 shrink-0 text-gray-400" aria-hidden="true" />
      </div>
    </Popover>
  );
}
