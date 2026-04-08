import type { ColumnDef, TableMeta } from '@tanstack/react-table';
import clsx from 'clsx';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumber,
  formatPercentWithOptions,
} from '@/utils/format';
import { ColumnHeaderBadge } from '@/shared/ui/table/plugins/ColumnHeaderBadge';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import { ChecklistColumnSumHeader } from '@/app/checklist/[id]/ui/ChecklistColumnSumHeader';
import type { AggregateHeaderFormat } from '@/shared/ui/table/plugins/ColumnAggregateHeader';
import type { CellFormat } from '@/shared/ui/table/cells/editable';
import SortIcon from '@/shared/ui/table/SortIcon';
import type { FlatRateColumnConfig } from './config';
import { FlatRateStandardCell } from './FlatRateStandardCell';
import {
  FLAT_RATE_AUTO_COLUMNS,
  FLAT_RATE_COLUMNS,
  FLAT_RATE_SEARCH_AUTO_COLUMNS,
  getFlatRateCtrAutoSubjectDiffClassName,
  getFlatRateCtrDiffClassName,
  getFlatRateCtrSearchAutoSubjectDiffClassName,
} from './config';

const STYLES = {
  headerMain:
    'h-8.75! flex items-center justify-center font-semibold text-sm whitespace-pre-line leading-[120%]',
  headerSub: 'h-8.75 flex items-center justify-center font-medium text-sm leading-[100%]',
  cell: 'w-full h-full flex items-center justify-center',
  thBase: 'bg-yellow-200! font-sans! p-0! [&::before]:hidden !overflow-visible flex flex-col',
  tdBase: 'h-10! p-0! text-center! font-sans! text-sm!',
} as const;

const renderSortableHeaderTitle = (title: string, sortState: 'asc' | 'desc' | 'none') => (
  <div className={STYLES.cell}>
    <span className="pl-1">{title}</span>
    <span className="pl-1">
      <SortIcon width={14} height={14} sortState={sortState} />
    </span>
  </div>
);

const renderColumnBadge = (columnId: string, tableMeta?: TableMeta<ChecklistRow>) => {
  const ctrBadgeByColumnId = {
    ctrAuto: tableMeta?.ctrAutoBadge,
    ctrRsAuto: tableMeta?.ctrRsAutoBadge,
    ctrSearchAuto: tableMeta?.ctrSearchAutoBadge,
  } as const;
  const ctrBadge = ctrBadgeByColumnId[columnId as keyof typeof ctrBadgeByColumnId] || '0,00%';

  if (
    (columnId === 'ctrAuto' || columnId === 'ctrRsAuto' || columnId === 'ctrSearchAuto') &&
    ctrBadge != null
  ) {
    return <ColumnHeaderBadge color="var(--color-primary-500)" title="Рынок" value={ctrBadge} />;
  }

  if (
    (columnId === 'cpcRsAuto' || columnId === 'cpcAuto' || columnId === 'cpcSearchAuto') &&
    tableMeta?.maxCpcBadge != null
  ) {
    return (
      <ColumnHeaderBadge
        color="var(--color-danger-500)"
        title="MAX"
        value={tableMeta.maxCpcBadge}
      />
    );
  }

  return null;
};

const createCtrCombinedColumn = (config: FlatRateColumnConfig) => {
  const headerBgClass = '!bg-yellow-100';
  const headerClass = clsx(headerBgClass, STYLES.headerSub);
  const thClassName = clsx(STYLES.thBase, headerBgClass);

  return columnHelper.accessor((row: ChecklistRow) => row[config.fieldName], {
    id: config.id,
    header: (ctx) => (
      <div className="relative flex flex-col h-full w-full" data-column-id={config.id}>
        {renderColumnBadge(config.id, ctx.table.options.meta)}
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle(config.name, ctx.column.getIsSorted() || 'none')}
        </div>
        <div className={clsx(headerClass)}>
          <ChecklistColumnSumHeader
            accessor={config.fieldName}
            format="fractionPercent"
            fractionDigits={2}
            className="w-full text-center"
          />
        </div>
      </div>
    ),
    size: 100,
    enableSorting: true,
    meta: {
      tooltipText: config.tooltip,
      thClassName,
      tdClassName: STYLES.tdBase,
      showSortIcon: false,
      getExportValue: (cell) => {
        const raw = cell.getValue();
        if (typeof raw !== 'number') return '';
        return formatFractionPercentNullable(raw) ?? '';
      },
    },
    cell: (ctx) => {
      const raw = ctx.getValue();
      const value = typeof raw === 'number' ? raw : null;
      const diffRaw = config.subjectDiffFieldName
        ? ctx.row.original[config.subjectDiffFieldName]
        : null;
      const diffValue = typeof diffRaw === 'number' ? diffRaw : null;

      return (
        <div className={clsx('!bg-gray-light flex gap-3', STYLES.cell)}>
          <span>{formatFractionPercentNullable(value)}</span>
          <span
            className={clsx(
              config.subjectDiffFieldName === 'ctrAutoSubjectDiff'
                ? getFlatRateCtrAutoSubjectDiffClassName(diffValue)
                : config.subjectDiffFieldName === 'ctrSearchAutoSubjectDiff'
                  ? getFlatRateCtrSearchAutoSubjectDiffClassName(diffValue)
                  : getFlatRateCtrDiffClassName(diffValue),
              'text-[10px]',
            )}
          >
            {formatPercentWithOptions(diffValue, {
              fractionDigits: 2,
              multiplier: 100,
              emptyValue: '',
              showPositiveSign: true,
              roundingDigits: 1,
            })}
          </span>
        </div>
      );
    },
  });
};

const CELL_FORMAT_TO_AGGREGATE: Partial<Record<CellFormat, AggregateHeaderFormat>> = {
  [CELL_FORMAT.RUB]: 'currency',
  [CELL_FORMAT.PERCENT]: 'fractionPercent',
  [CELL_FORMAT.NUMBER]: 'number',
};

const createStandardColumn = (config: FlatRateColumnConfig) => {
  const headerBgClass = '!bg-yellow-100';
  const headerClass = clsx(headerBgClass, STYLES.headerSub);
  const thClassName = clsx(STYLES.thBase, headerBgClass);
  const aggregateFormat = CELL_FORMAT_TO_AGGREGATE[config.format] ?? 'number';
  const fractionDigits = config.format === CELL_FORMAT.PERCENT ? 2 : undefined;

  return columnHelper.accessor((row: ChecklistRow) => row[config.fieldName], {
    id: config.id,
    header: (ctx) => (
      <div className="relative flex flex-col h-full w-full" data-column-id={config.id}>
        {renderColumnBadge(config.id, ctx.table.options.meta)}
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle(config.name, ctx.column.getIsSorted() || 'none')}
        </div>
        <div className={clsx(headerClass)}>
          <ChecklistColumnSumHeader
            accessor={config.fieldName}
            format={aggregateFormat}
            fractionDigits={fractionDigits}
            className="w-full text-center"
          />
        </div>
      </div>
    ),
    size: 80,
    enableSorting: true,
    meta: {
      thClassName,
      tdClassName: STYLES.tdBase,
      tooltipText: config.tooltip,
      showSortIcon: false,
      getExportValue: (cell) => {
        const raw = cell.getValue();
        if (typeof raw !== CELL_FORMAT.NUMBER) return '';
        return config.format === CELL_FORMAT.RUB
          ? (formatCurrencyRubNullable(raw as number) ?? '')
          : (formatNumber(raw as number) ?? '');
      },
    },
    cell: (ctx) => {
      return (
        <FlatRateStandardCell
          value={ctx.getValue()}
          format={config.format}
          fieldName={config.fieldName}
          row={ctx.row.original}
          rows={ctx.table.getRowModel().rows.map((row) => row.original)}
          className={STYLES.cell}
        />
      );
    },
  });
};

const flatRateBlockColumns = FLAT_RATE_COLUMNS.map((config) =>
  config.type === 'ctr' ? createCtrCombinedColumn(config) : createStandardColumn(config),
);
const flatRateAutoBlockColumns = FLAT_RATE_AUTO_COLUMNS.map((config) =>
  config.type === 'ctr' ? createCtrCombinedColumn(config) : createStandardColumn(config),
);
const flatRateSearchAutoBlockColumns = FLAT_RATE_SEARCH_AUTO_COLUMNS.map((config) =>
  config.type === 'ctr' ? createCtrCombinedColumn(config) : createStandardColumn(config),
);

const flatRateGroupColumn = columnHelper.group({
  id: 'flat_rate',
  header: 'Рекомендательные полки',
  meta: {
    thClassName:
      'bg-yellow-200! [&::before]:hidden border-b! border-gray-300! h-8.75! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0!',
  },
  columns: flatRateBlockColumns,
});

const flatRateAutoGroupColumn = columnHelper.group({
  id: 'flat_rate_auto',
  header: 'Единая ставка',
  meta: {
    thClassName:
      'bg-yellow-200! [&::before]:hidden border-b! border-gray-300! h-8.75! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0!',
  },
  columns: flatRateAutoBlockColumns,
});

const flatRateSearchAutoGroupColumn = columnHelper.group({
  id: 'flat_rate_search_auto',
  header: 'Поиск + Каталог',
  meta: {
    thClassName:
      'bg-yellow-200! [&::before]:hidden border-b! border-gray-300! h-8.75! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0!',
  },
  columns: flatRateSearchAutoBlockColumns,
});

export const flatRateBlock = {
  id: 'flat_rate',
  section: {
    id: 'flat_rate_section',
    label: 'Единая ставка',
    barColor: 'var(--color-yellow-200)',
    defaultExpanded: true,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: [
      ...FLAT_RATE_COLUMNS.map((c) => c.id),
      ...FLAT_RATE_SEARCH_AUTO_COLUMNS.map((c) => c.id),
    ],
  },
  columns: [flatRateGroupColumn] as ColumnDef<ChecklistRow>[],
};

export const flatRateAutoBlock = {
  id: 'flat_rate_auto',
  columns: [flatRateAutoGroupColumn] as ColumnDef<ChecklistRow>[],
};

export const flatRateSearchAutoBlock = {
  id: 'flat_rate_search_auto',
  columns: [flatRateSearchAutoGroupColumn] as ColumnDef<ChecklistRow>[],
};
