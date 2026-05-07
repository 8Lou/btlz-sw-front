import clsx from 'clsx';
import { COL_METRIC_WIDTH, columnHelper } from '../columnHelper';
import {
  adPercentClassName,
  drrGradientStyle,
  renderCpm,
  renderInt,
  renderPct,
  renderRub,
} from '../../lib/cellRenderers';
import type { EntryPointsTableBlock } from '../types';
import styles from '../../ui/EntryPointsTable.module.scss';

const HEADER_TONE = styles.groupBlue;

const spentColumn = columnHelper.accessor((row) => row.spent, {
  id: 'spent',
  header: 'Потрачено',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderRub(getValue()),
  meta: { thClassName: HEADER_TONE },
});

const adImpressionsColumn = columnHelper.accessor((row) => row.adImpressions, {
  id: 'adImpressions',
  header: 'Показов РК',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderInt(getValue()),
  meta: { thClassName: HEADER_TONE },
});

const adClicksColumn = columnHelper.accessor((row) => row.adClicks, {
  id: 'adClicks',
  header: 'Кликов РК',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderInt(getValue()),
  meta: { thClassName: HEADER_TONE },
});

const cpmColumn = columnHelper.accessor((row) => row.cpm, {
  id: 'cpm',
  header: 'CPM',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderCpm(getValue()),
  meta: { thClassName: HEADER_TONE },
});

const adPercentColumn = columnHelper.accessor((row) => row.adPercent, {
  id: 'adPercent',
  header: '% РК',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderPct(getValue()),
  meta: {
    thClassName: HEADER_TONE,
    tdClassName: (row) => adPercentClassName(row.adPercentState) ?? '',
  },
});

const organicPercentColumn = columnHelper.accessor((row) => row.organicPercent, {
  id: 'organicPercent',
  header: '% Органики',
  size: COL_METRIC_WIDTH,
  cell: ({ getValue }) => renderPct(getValue()),
  meta: { thClassName: HEADER_TONE },
});

const drrzColumn = columnHelper.accessor((row) => row.drrz.value ?? 0, {
  id: 'drrz',
  header: 'ДРРз',
  size: COL_METRIC_WIDTH,
  cell: ({ row }) => renderPct(row.original.drrz.value ?? 0),
  meta: {
    thClassName: clsx(HEADER_TONE, styles.groupEnd),
    tdClassName: styles.groupEnd,
    tdStyles: (row) => drrGradientStyle(row.drrz) ?? {},
  },
});

export const advertisingBlock: EntryPointsTableBlock = {
  id: 'advertising',
  groupColumn: columnHelper.group({
    id: 'advertising_group',
    header: 'Реклама',
    meta: { thClassName: HEADER_TONE },
    columns: [
      spentColumn,
      adImpressionsColumn,
      adClicksColumn,
      cpmColumn,
      adPercentColumn,
      organicPercentColumn,
      drrzColumn,
    ],
  }),
};
