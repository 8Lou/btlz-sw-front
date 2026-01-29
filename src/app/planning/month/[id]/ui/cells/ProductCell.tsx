'use client';

import React from 'react';
import { ImageCell } from '@/components/table/TableBody';
import ImageXIcon from '@/icons/ImageXIcon';
import { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import styles from './ProductCell.module.scss';

export default function ProductCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  const data = row.original;
  const imageUrl = data.product_image_url || '';

  function handleClick(): void {
    row.toggleSelected();
  }

  return (
    <div className={styles.item} onClick={handleClick}>
      <div className={styles.left}>
        {imageUrl ? (
          <ImageCell imageUrl={imageUrl} />
        ) : (
          <div className={styles.noImage}>
            <ImageXIcon />
          </div>
        )}
      </div>
      <div className={styles.right}>
        <div className={styles.title}>{data.product_title || ''}</div>
        <div className={styles.text}>{data.nm_id || ''}</div>
      </div>
    </div>
  );
}
