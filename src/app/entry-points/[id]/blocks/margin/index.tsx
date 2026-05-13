import clsx from 'clsx';
import { COL_METRIC_WIDTH, columnHelper } from '../columnHelper';
import { marginGradientStyle, renderPct, renderRub } from '../../lib/cellRenderers';
import type { EntryPointsTableBlock } from '../types';
import styles from '../../ui/EntryPointsTable.module.scss';

const HEADER_TONE = styles.groupBlue;

const marginPercentColumn = columnHelper.accessor((row) => row.marginPercent.value ?? 0, {
  id: 'marginPercent',
  header: '%',
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPct(row.original.marginPercent.value ?? 0),
  meta: {
    thClassName: HEADER_TONE,
    tdStyles: (row, table) => {
      const useGradient = table.options.meta?.entryPointsHasMarginGradient === true;

      if (!useGradient) return {};

      return marginGradientStyle(row.marginPercent) ?? {};
    },
  },
});

const marginRubColumn = columnHelper.accessor((row) => row.marginRub, {
  id: 'marginRub',
  header: 'Руб.',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderRub(getValue()),
  meta: {
    thClassName: clsx(HEADER_TONE, styles.groupEnd),
    tdClassName: styles.groupEnd,
  },
});

export const marginBlock: EntryPointsTableBlock = {
  id: 'margin',
  groupColumn: columnHelper.group({
    id: 'margin_group',
    header: 'Маржа до ДРР',
    meta: { thClassName: HEADER_TONE },
    columns: [marginPercentColumn, marginRubColumn],
  }),
};
