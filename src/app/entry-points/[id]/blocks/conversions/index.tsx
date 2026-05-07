import clsx from 'clsx';
import { COL_METRIC_WIDTH, columnHelper } from '../columnHelper';
import { renderPct, shareGradientStyle } from '../../lib/cellRenderers';
import type { EntryPointsTableBlock } from '../types';
import styles from '../../ui/EntryPointsTable.module.scss';

const HEADER_TONE = styles.groupGreen;

const impressionToOrderColumn = columnHelper.accessor((row) => row.impressionToOrder.value ?? 0, {
  id: 'impressionToOrder',
  header: 'Показ→Заказ',
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPct(row.original.impressionToOrder.value ?? 0),
  meta: {
    thClassName: HEADER_TONE,
    tdStyles: (row) => shareGradientStyle(row.impressionToOrder) ?? {},
  },
});

const clickToOrderColumn = columnHelper.accessor((row) => row.clickToOrder.value ?? 0, {
  id: 'clickToOrder',
  header: 'Клик→Заказ',
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPct(row.original.clickToOrder.value ?? 0),
  meta: {
    thClassName: clsx(HEADER_TONE, styles.groupEnd),
    tdClassName: styles.groupEnd,
    tdStyles: (row) => shareGradientStyle(row.clickToOrder) ?? {},
  },
});

export const conversionsBlock: EntryPointsTableBlock = {
  id: 'conversions',
  groupColumn: columnHelper.group({
    id: 'conversions_group',
    header: 'Конверсии',
    meta: { thClassName: HEADER_TONE },
    columns: [impressionToOrderColumn, clickToOrderColumn],
  }),
};
