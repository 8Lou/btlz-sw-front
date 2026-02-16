import { ImageCell } from '@/components/table/TableBody';
import ImageXIcon from '@/icons/ImageXIcon';
import { Row } from '@tanstack/react-table';
import type { UnitRow } from '../../model/UnitRow';
import styles from './item.styles.module.scss';

const ItemColumn = ({ row }: { row: Row<UnitRow> }) => {
  const data = row.original;
  const imageUrl =
    typeof data.imageUrl === 'string'
      ? data.imageUrl
      : typeof data.basket === 'string'
        ? data.basket
        : '';

  function handleClick(): void {
    row.toggleSelected();
  }

  return (
    <div className={`${styles.item}`} onClick={handleClick}>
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
        <div className={styles.title}>{data.subjectName || ''}</div>
        <div className={styles.text}>
          {data.nmId || ''} / {'' /* TODO: Ожидается поле с бэка */}
        </div>
      </div>
    </div>
  );
};

export default ItemColumn;
