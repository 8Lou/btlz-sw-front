import React from 'react';
import styles from './item.styles.module.scss';
import { ImageCell } from '@/components/table/TableBody';
import { Row } from '@/components/baseTable/types';
import ImageXIcon from '@/public/images/icons/ImageXIcon';

const ItemColumn = ({ row }: { row: Row }) => {
  return (
    <div className={`${styles.item}`}>
      <div className={styles.left}>
        {row.imageUrl ? (
          <ImageCell imageUrl={`${row.imageUrl || row.basket || ''}`} />
        ) : (
          <div className={styles.noImage}>
            <ImageXIcon/>
          </div>
        )}
      </div>
      <div className={styles.right}>
        <div className={styles.title}>{row.subjectName}</div>
        <div className={styles.text}>{row.title}</div>
      </div>
    </div>
  );
};

export default ItemColumn;
