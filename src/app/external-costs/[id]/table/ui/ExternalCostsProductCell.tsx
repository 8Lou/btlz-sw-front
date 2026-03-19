'use client';

import { ImageCell } from '@/components/table/TableBody';
import ImageXIcon from '@/icons/ImageXIcon';
import type { Row } from '@tanstack/react-table';
import React, { useCallback, useRef, useState } from 'react';
import styles from '@/app/planning/month/[id]/ui/cells/ProductCell.module.scss';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';
import type { PopoverRef } from '@/shared/ui/popover/types';
import ProductSelectModal from '@/app/planning/month/[id]/ui/ProductSelectModal';
import type { ExternalCostRow } from '../../types';
import clsx from 'clsx';

export default function ExternalCostsProductCell({ row }: { row: Row<ExternalCostRow> }) {
  const data = row.original;
  const imageUrl = '';
  const title = data.title ?? '';
  const nmId = data.nmId ?? '';
  const vendorCode = data.vendorCode ?? '';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const popoverRef = useRef<PopoverRef>(null);

  const handleClose = useCallback(() => {
    setIsModalOpen(false);
    popoverRef.current?.hide();
  }, []);

  return (
    <Popover
      ref={popoverRef}
      trigger="click"
      placement="bottomLeft"
      offset={8}
      visible={isModalOpen}
      onVisibleChange={setIsModalOpen}
      className={styles.popoverWrapper}
      clickOutSideClb={handleClose}
      content={
        <ProductSelectModal
          isOpen={isModalOpen}
          onClose={handleClose}
          products={[]}
          selectedProductIds={[]}
          onApply={() => handleClose()}
        />
      }
    >
      <div className={clsx('!bg-gray-100', styles.item, isModalOpen ? styles.highlighted : '')}>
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
          <div className={styles.title}>{title || ''}</div>
          <div className={styles.text}>
            {nmId} / {vendorCode}
          </div>
        </div>
      </div>
    </Popover>
  );
}
