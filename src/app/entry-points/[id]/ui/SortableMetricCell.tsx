import SortIcon from '@/shared/ui/table/SortIcon';
import styles from './EntryPointsTable.module.scss';

interface Props {
  sortState: 'asc' | 'desc' | 'none';
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  children: React.ReactNode;
}

const SortableMetricCell = ({ sortState, onClick, children }: Props) => (
  <button type="button" className={styles.sortableCell} onClick={onClick} disabled={!onClick}>
    <span className={styles.sortableCellValue}>{children}</span>
    <span className={styles.sortableCellIcon}>
      <SortIcon width={12} height={12} sortState={sortState} />
    </span>
  </button>
);

export default SortableMetricCell;
