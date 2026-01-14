import HeaderCell from '@/components/baseTable/components/HeaderCell';
import HeaderGroups, { Group } from '@/components/baseTable/components/groups';
import { Column, Row } from '@/components/baseTable/types';
import styles from './baseTable.styles.module.scss';

type PropsType<TRow extends Row> = {
  fixedCols: Column<TRow>[];
  scrolledCols: Column<TRow>[];
  groups: Group<TRow>[];
  sortFn: (val: string) => void;
  curSortValue: string;
  curSort: boolean;
  fixedGap: number;
};

const TableHead = <TRow extends Row>({
  fixedCols,
  scrolledCols,
  groups,
  sortFn,
  curSortValue,
  curSort,
  fixedGap,
}: PropsType<TRow>) => {
  const allWidth = [...scrolledCols].reduce((acc, col) => acc + col.width, 0);

  return (
    <div className={styles.tableHeadOuter} style={{ width: allWidth }}>
      <div className={styles.tableHead}>
        <HeaderGroups width={allWidth} groupsGap={fixedGap} groups={groups} />
        <div className={styles.fixedColsWp}>
          {fixedCols.map((col, i) => (
            <HeaderCell
              curSort={curSort}
              curSortValue={curSortValue}
              sortFn={sortFn}
              key={`${col.id}-${i}`}
              col={col}
            />
          ))}
        </div>
        <div className={styles.headScrolled}>
          {scrolledCols.map((col, i) => (
            <HeaderCell
              curSort={curSort}
              curSortValue={curSortValue}
              sortFn={sortFn}
              key={`${col.id}-${i}`}
              col={col}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TableHead;
