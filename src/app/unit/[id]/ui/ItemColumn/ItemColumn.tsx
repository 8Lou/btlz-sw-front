import { ImageCell } from '@/components/table/TableBody';
import ImageXIcon from '@/icons/ImageXIcon';
import { Row, Table } from '@tanstack/react-table';
import type { UnitRow } from '../../model/UnitRow';
import styles from './item.styles.module.scss';

const ItemColumn = ({ row, table }: { row: Row<UnitRow>; table: Table<UnitRow> }) => {
  const data = row.original;
  const imageUrl = typeof data.imageUrl === 'string' ? data.imageUrl : '';

  function handleMouseDown(e: React.MouseEvent): void {
    if (e.button !== 0 || !e.shiftKey) return;

    e.preventDefault();
  }

  function handleClick(e: React.MouseEvent): void {
    if (e.button === 0 && e.shiftKey) {
      row.toggleSelected();
      window.getSelection()?.removeAllRanges();

      return;
    }

    const isSelected = row.getIsSelected();

    table.resetRowSelection();

    if (!isSelected) {
      row.toggleSelected(true);
    }
  }

  return (
    <div className={`${styles.item}`} onMouseDown={handleMouseDown} onClick={handleClick}>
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
          {data.nmId || ''} / {data.vendorCode || ''}
        </div>
      </div>
    </div>
  );
};

export default ItemColumn;
