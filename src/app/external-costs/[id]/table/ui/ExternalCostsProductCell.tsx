'use client';

import { ImageCell } from '@/components/table/TableBody';
import ImageXIcon from '@/icons/ImageXIcon';
import type { Row } from '@tanstack/react-table';
import React from 'react';
import styles from '@/app/planning/month/[id]/ui/cells/ProductCell.module.scss';
import type { ExternalCostRow } from '../../types';
import clsx from 'clsx';

interface Props {
  row: Row<ExternalCostRow>;
}

export default function ExternalCostsProductCell({ row }: Props) {
  const data = row.original;
  const photoUrl = data.photoUrl;
  const title = data.title ?? '';
  const nmId = data.nmId ?? '';
  const vendorCode = data.vendorCode ?? '';

  return (
    <div className={clsx('bg-gray-100!', styles.item, 'cursor-default!')}>
      <div className={styles.left}>
        {photoUrl ? (
          <ImageCell imageUrl={photoUrl} width={32} height={32} />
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
  );
}
