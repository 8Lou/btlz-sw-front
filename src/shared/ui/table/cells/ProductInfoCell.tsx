'use client';

import { ImageCell } from '@/components/table/TableBody';
import ImageXIcon from '@/icons/ImageXIcon';
import React from 'react';
import styles from '@/app/planning/month/[id]/ui/cells/ProductCell.module.scss';
import clsx from 'clsx';

interface Props {
  photoUrl?: string | null;
  title?: string | null;
  nmId?: string | number | null;
  vendorCode?: string | number | null;
  className?: string;
}

export function ProductInfoCell({ photoUrl, title, nmId, vendorCode, className }: Props) {
  return (
    <div className={clsx('bg-gray-100!', styles.item, 'cursor-default!', className)}>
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
        <div className={styles.title}>{title}</div>
        <div className={styles.text}>
          {nmId} / {vendorCode}
        </div>
      </div>
    </div>
  );
}
