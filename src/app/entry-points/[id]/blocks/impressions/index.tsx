import clsx from 'clsx';
import { COL_METRIC_WIDTH, columnHelper } from '../columnHelper';
import { renderInt, renderPct, shareGradientStyle } from '../../lib/cellRenderers';
import type { EntryPointsTableBlock } from '../types';
import styles from '../../ui/EntryPointsTable.module.scss';

const HEADER_TONE = styles.groupYellow;

const impressionsCountColumn = columnHelper.accessor((row) => row.impressionsCount, {
  id: 'impressionsCount',
  header: 'Кол-во',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderInt(getValue()),
  meta: { thClassName: HEADER_TONE },
});

const impressionsShareColumn = columnHelper.accessor((row) => row.impressionsShare.value ?? 0, {
  id: 'impressionsShare',
  header: 'Доля',
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPct(row.original.impressionsShare.value ?? 0),
  meta: {
    thClassName: clsx(HEADER_TONE, styles.groupEnd),
    tdClassName: styles.groupEnd,
    tdStyles: (row) => shareGradientStyle(row.impressionsShare) ?? {},
  },
});

export const impressionsBlock: EntryPointsTableBlock = {
  id: 'impressions',
  groupColumn: columnHelper.group({
    id: 'impressions_group',
    header: 'Показы',
    meta: { thClassName: HEADER_TONE },
    columns: [impressionsCountColumn, impressionsShareColumn],
  }),
};
