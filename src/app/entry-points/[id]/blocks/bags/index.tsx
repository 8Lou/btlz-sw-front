import clsx from 'clsx';
import { COL_METRIC_WIDTH, columnHelper } from '../columnHelper';
import {
  priceClassName,
  renderInt,
  renderPct,
  renderRub2,
  shareGradientStyle,
} from '../../lib/cellRenderers';
import type { EntryPointsTableBlock } from '../types';
import styles from '../../ui/EntryPointsTable.module.scss';

const HEADER_TONE = styles.groupAmber;

const bagsCountColumn = columnHelper.accessor((row) => row.bagsCount, {
  id: 'bagsCount',
  header: 'Кол-во',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderInt(getValue()),
  meta: { thClassName: HEADER_TONE },
});

const bagsShareColumn = columnHelper.accessor((row) => row.bagsShare.value ?? 0, {
  id: 'bagsShare',
  header: 'Доля',
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPct(row.original.bagsShare.value ?? 0),
  meta: {
    thClassName: HEADER_TONE,
    tdStyles: (row) => shareGradientStyle(row.bagsShare) ?? {},
  },
});

const clickToBagColumn = columnHelper.accessor((row) => row.clickToBag.value ?? 0, {
  id: 'clickToBag',
  header: 'Клик→Корз.',
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPct(row.original.clickToBag.value ?? 0),
  meta: {
    thClassName: HEADER_TONE,
    tdStyles: (row) => shareGradientStyle(row.clickToBag) ?? {},
  },
});

const bagsPriceColumn = columnHelper.accessor((row) => row.bagsPrice, {
  id: 'bagsPrice',
  header: 'Цена',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderRub2(getValue()),
  meta: {
    thClassName: HEADER_TONE,
    tdClassName: (row) => priceClassName(row.bagsPriceState) ?? '',
  },
});

const bagsMaxColumn = columnHelper.accessor((row) => row.bagsMax, {
  id: 'bagsMax',
  header: 'MAX',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderRub2(getValue()),
  meta: {
    thClassName: clsx(HEADER_TONE, styles.groupEnd),
    tdClassName: styles.groupEnd,
  },
});

export const bagsBlock: EntryPointsTableBlock = {
  id: 'bags',
  groupColumn: columnHelper.group({
    id: 'bags_group',
    header: 'Корзины',
    meta: { thClassName: HEADER_TONE },
    columns: [bagsCountColumn, bagsShareColumn, clickToBagColumn, bagsPriceColumn, bagsMaxColumn],
  }),
};
