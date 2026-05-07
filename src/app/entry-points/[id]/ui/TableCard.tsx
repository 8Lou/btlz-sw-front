import type { ReactNode } from 'react';
import ColGroup from './ColGroup';
import styles from './EntryPointsTable.module.scss';

interface Props {
  children: ReactNode;
}

const TableCard = ({ children }: Props) => (
  <div className={styles.card}>
    <table className={styles.table}>
      <ColGroup />
      <tbody>{children}</tbody>
    </table>
  </div>
);

export default TableCard;
