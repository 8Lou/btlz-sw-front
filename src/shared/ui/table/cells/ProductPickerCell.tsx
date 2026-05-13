'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { PlusIcon } from '@/icons';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import type { PopoverRef } from '@/shared/ui/popover/types';
import ProductSelectModal from '@/app/planning/month/[id]/ui/ProductSelectModal';
import { useWbCards } from '@/hooks/useWbCards';

interface Props {
  workspaceId: number | null;
  selectedNmId: number | null;
  onSelect: (nmId: number) => void;
}

export const ProductPickerCell = ({ workspaceId, selectedNmId, onSelect }: Props) => {
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const productPopoverRef = useRef<PopoverRef>(null);
  const { items: productOptions } = useWbCards(workspaceId, isProductModalOpen);

  const selectedProduct = useMemo(
    () => productOptions.find((product) => Number(product.nmId) === selectedNmId) ?? null,
    [productOptions, selectedNmId],
  );
  const selectedDisplayNmId = selectedProduct?.nmId ?? (selectedNmId ? String(selectedNmId) : null);

  const handleProductModalClose = useCallback(() => {
    setIsProductModalOpen(false);
    productPopoverRef.current?.hide();
  }, []);

  const handleProductApply = useCallback(
    (selectedIds: number[]) => {
      const nextNmId = selectedIds[0];

      if (typeof nextNmId !== 'number' || Number.isNaN(nextNmId)) {
        handleProductModalClose();

        return;
      }

      onSelect(nextNmId);
      handleProductModalClose();
    },
    [handleProductModalClose, onSelect],
  );

  return (
    <Popover
      ref={productPopoverRef}
      trigger="click"
      placement="bottom"
      offset={4}
      visible={isProductModalOpen}
      onVisibleChange={setIsProductModalOpen}
      clickOutSideClb={handleProductModalClose}
      className="w-full h-full"
      content={
        <ProductSelectModal
          isOpen={isProductModalOpen}
          onClose={handleProductModalClose}
          items={productOptions}
          selectedProductIds={typeof selectedNmId === 'number' ? [selectedNmId] : []}
          mode="single"
          onApply={handleProductApply}
        />
      }
    >
      <div
        className={clsx(
          'flex items-center justify-center w-full h-full',
          'bg-white border-2 border-dashed rounded-md border-primary-500/20',
          'cursor-pointer',
        )}
      >
        {selectedDisplayNmId ? (
          <div>{selectedDisplayNmId}</div>
        ) : (
          <PlusIcon width={20} height={20} color="var(--color-primary-500)" />
        )}
      </div>
    </Popover>
  );
}
