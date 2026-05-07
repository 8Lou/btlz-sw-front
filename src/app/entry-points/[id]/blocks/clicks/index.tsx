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

const clicksCountColumn = columnHelper.accessor((row) => row.clicksCount, {
  id: 'clicksCount',
  header: 'Кол-во',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderInt(getValue()),
  meta: { thClassName: HEADER_TONE },
});

const clicksShareColumn = columnHelper.accessor((row) => row.clicksShare.value ?? 0, {
  id: 'clicksShare',
  header: 'Доля',
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPct(row.original.clicksShare.value ?? 0),
  meta: {
    thClassName: HEADER_TONE,
    tdStyles: (row) => shareGradientStyle(row.clicksShare) ?? {},
  },
});

const ctrColumn = columnHelper.accessor((row) => row.ctr, {
  id: 'ctr',
  header: 'CTR',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderPct(getValue()),
  meta: { thClassName: HEADER_TONE },
});

const clicksPriceColumn = columnHelper.accessor((row) => row.clicksPrice, {
  id: 'clicksPrice',
  header: 'Цена',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderRub2(getValue()),
  meta: {
    thClassName: HEADER_TONE,
    tdClassName: (row) => priceClassName(row.clicksPriceState) ?? '',
  },
});

const clicksMaxColumn = columnHelper.accessor((row) => row.clicksMax, {
  id: 'clicksMax',
  header: 'MAX',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderRub2(getValue()),
  meta: {
    thClassName: clsx(HEADER_TONE, styles.groupEnd),
    tdClassName: styles.groupEnd,
  },
});

export const clicksBlock: EntryPointsTableBlock = {
  id: 'clicks',
  groupColumn: columnHelper.group({
    id: 'clicks_group',
    header: 'Клики',
    meta: { thClassName: HEADER_TONE },
    columns: [clicksCountColumn, clicksShareColumn, ctrColumn, clicksPriceColumn, clicksMaxColumn],
  }),
};
