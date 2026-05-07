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

const ordersCountColumn = columnHelper.accessor((row) => row.ordersCount, {
  id: 'ordersCount',
  header: 'Кол-во',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderInt(getValue()),
  meta: { thClassName: HEADER_TONE },
});

const ordersShareColumn = columnHelper.accessor((row) => row.ordersShare.value ?? 0, {
  id: 'ordersShare',
  header: 'Доля',
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPct(row.original.ordersShare.value ?? 0),
  meta: {
    thClassName: HEADER_TONE,
    tdStyles: (row) => shareGradientStyle(row.ordersShare) ?? {},
  },
});

const bagToOrderColumn = columnHelper.accessor((row) => row.bagToOrder.value ?? 0, {
  id: 'bagToOrder',
  header: 'Корз.→Заказ',
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPct(row.original.bagToOrder.value ?? 0),
  meta: {
    thClassName: HEADER_TONE,
    tdStyles: (row) => shareGradientStyle(row.bagToOrder) ?? {},
  },
});

const ordersPriceColumn = columnHelper.accessor((row) => row.ordersPrice, {
  id: 'ordersPrice',
  header: 'Цена',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderRub2(getValue()),
  meta: {
    thClassName: HEADER_TONE,
    tdClassName: (row) => priceClassName(row.ordersPriceState) ?? '',
  },
});

const ordersMaxColumn = columnHelper.accessor((row) => row.ordersMax, {
  id: 'ordersMax',
  header: 'MAX',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderRub2(getValue()),
  meta: {
    thClassName: clsx(HEADER_TONE, styles.groupEnd),
    tdClassName: styles.groupEnd,
  },
});

export const ordersBlock: EntryPointsTableBlock = {
  id: 'orders',
  groupColumn: columnHelper.group({
    id: 'orders_group',
    header: 'Заказы',
    meta: { thClassName: HEADER_TONE },
    columns: [
      ordersCountColumn,
      ordersShareColumn,
      bagToOrderColumn,
      ordersPriceColumn,
      ordersMaxColumn,
    ],
  }),
};
