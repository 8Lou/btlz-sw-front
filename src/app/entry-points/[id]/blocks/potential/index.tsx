import clsx from 'clsx';
import { COL_METRIC_WIDTH, columnHelper } from '../columnHelper';
import { potentialGradientStyle, renderPotentialValue } from '../../lib/cellRenderers';
import type { EntryPointsTableBlock } from '../types';
import styles from '../../ui/EntryPointsTable.module.scss';

const HEADER_TONE = styles.groupBlue;

const potential10xColumn = columnHelper.accessor((row) => row.potential10x.value ?? 0, {
  id: 'potential10x',
  header: () => null,
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPotentialValue(row.original.potential10x.value),
  meta: {
    hideHeader: true,
    tdClassName: clsx(styles.potentialCol, styles.groupEnd),
    tdStyles: (row) => potentialGradientStyle(row.potential10x) ?? {},
  },
});

export const potentialBlock: EntryPointsTableBlock = {
  id: 'potential',
  groupColumn: columnHelper.group({
    id: 'potential_group',
    header: () => (
      <>
        Потенциал
        <br />
        10X
      </>
    ),
    meta: {
      thClassName: clsx(HEADER_TONE, styles.potentialCol),
      spanAllRows: true,
    },
    columns: [potential10xColumn],
  }),
};
