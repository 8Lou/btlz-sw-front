import React from 'react';
import styles from './item.styles.module.scss';
import { ImageCell } from '@/components/table/TableBody';
import { UnitRow } from '@/app/unit/types/UnitRow';
import ImageXIcon from '@/public/images/icons/ImageXIcon';

const ItemColumn = ({ row }: { row: UnitRow }) => {
  const imageUrl = typeof row.imageUrl === 'string' ? row.imageUrl : typeof row.basket === 'string' ? row.basket : '';
  
  return (
    <div className={`${styles.item}`}>
      <div className={styles.left}>
        {imageUrl ? (
          <ImageCell imageUrl={imageUrl} />
        ) : (
          <div className={styles.noImage}>
            <ImageXIcon/>
          </div>
        )}
      </div>
      <div className={styles.right}>
        <div className={styles.title}>{row.subjectName || ''}</div>
        <div className={styles.text}>{row.title || ''}</div>
      </div>
    </div>
  );
};

export default ItemColumn;
