import type { ColumnDef, TableMeta } from '@tanstack/react-table';
import clsx from 'clsx';
import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumber,
  formatPercentWithOptions,
} from '@/utils/format';
import { ColumnHeaderBadge } from '@/shared/ui/table/plugins/ColumnHeaderBadge';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import type { ChecklistSummary } from '@/app/checklist/[id]/model/checklist.types';
import type { CellFormat } from '@/shared/ui/table/cells/editable';
import SortIcon from '@/shared/ui/table/SortIcon';
import type { FlatRateColumnConfig } from './config';
import { AdvertisingStandardCell } from './AdvertisingStandardCell';
import {
  FLAT_RATE_AUTO_COLUMNS,
  FLAT_RATE_COLUMNS,
  MANUAL_BID_COLUMNS,
  MANUAL_BID_RS_COLUMNS,
  MANUAL_BID_SEARCH_COLUMNS,
  MANUAL_BID_PPC_COLUMNS,
  FLAT_RATE_SEARCH_AUTO_COLUMNS,
  getFlatRateCtrAutoSubjectDiffClassName,
  getFlatRateCtrDiffClassName,
  getFlatRateCtrManualSubjectDiffClassName,
  getFlatRateCtrPpcSubjectDiffClassName,
  getFlatRateCtrSearchAutoSubjectDiffClassName,
  getFlatRateCtrSearchManualSubjectDiffClassName,
} from './config';

const STYLES = {
  headerMain:
    'h-8.75! flex items-center justify-center font-semibold text-sm whitespace-pre-line leading-[120%]',
  headerSub: 'h-8.75 flex items-center justify-center font-medium text-sm leading-[100%]',
  groupHeaderThBase:
    '[&::before]:hidden border-b! border-gray-300! h-8.70! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0!',
  cell: 'w-full h-full flex items-center justify-center',
  thBase: 'bg-yellow-200! font-sans! p-0! [&::before]:hidden !overflow-visible flex flex-col',
  tdBase: 'bg-white! h-10! p-0! text-center! font-sans! text-sm!',
} as const;

const AUTO_TONES = {
  headerMainBgClass: '!bg-yellow-200',
  headerSubBgClass: '!bg-yellow-100',
} as const;

const MANUAL_TONES = {
  headerMainBgClass: '!bg-sky-100',
  headerSubBgClass: '!bg-sky-50',
} as const;

const PPC_TONES = {
  headerMainBgClass: '!bg-sand-100',
  headerSubBgClass: '!bg-sand-50',
} as const;

const GROUP_HEADER_TH_CLASSNAME = {
  auto: clsx(AUTO_TONES.headerMainBgClass, STYLES.groupHeaderThBase),
  manual: clsx(MANUAL_TONES.headerMainBgClass, STYLES.groupHeaderThBase),
  ppc: clsx(PPC_TONES.headerMainBgClass, STYLES.groupHeaderThBase),
} as const;

const MAX_CPC_BADGE_TOOLTIP =
  'MAX цена клика. \nПредельная стоимость одного клика, при которой товар работает без убытка.';

const renderSortableHeaderTitle = (
  title: string,
  sortState: 'asc' | 'desc' | 'none',
  showSortIcon: boolean = true,
) => (
  <div className={STYLES.cell}>
    <span className="pl-1">{title}</span>
    {showSortIcon ? (
      <span className="pl-1">
        <SortIcon width={14} height={14} sortState={sortState} />
      </span>
    ) : null}
  </div>
);

const renderColumnBadge = (columnId: string, tableMeta?: TableMeta<ChecklistRow>) => {
  const marketBadgeByColumnId = {
    ctrAuto: tableMeta?.ctrAutoBadge ?? '—',
    ctrRsAuto: tableMeta?.ctrRsAutoBadge ?? '—',
    ctrSearchAuto: tableMeta?.ctrSearchAutoBadge ?? '—',
    ctrManual: tableMeta?.ctrManualBadge ?? '—',
    ctrRsManual: tableMeta?.ctrRsManualBadge ?? '—',
    ctrSearchManual: tableMeta?.ctrSearchManualBadge ?? '—',
    ctrPpc:
      (tableMeta as (TableMeta<ChecklistRow> & { ctrPpcBadge?: string }) | undefined)
        ?.ctrPpcBadge ?? '—',
  } as const;
  const marketBadge = marketBadgeByColumnId[columnId as keyof typeof marketBadgeByColumnId];
  const marketBadgeTooltipByColumnId = {
    ctrAuto:
      'Среднерыночный показатель CTR. Основан на обезличенных данных от наших партнеров с десятками тысяч РК.',
    ctrRsAuto:
      'Среднерыночный показатель CTR. Основан на обезличенных данных от наших партнеров с десятками тысяч РК.',
    ctrSearchAuto:
      'Среднерыночный показатель CTR именно в Поисковой рекламе. Берем обезличенные данные от наших партнеров с десятками тысяч РК.',
    ctrManual:
      'Среднерыночный показатель CTR именно в ПРК. Берем обезличенные данные от наших партнеров с десятками тысяч РК.',
    ctrRsManual:
      'Среднерыночный показатель CTR именно в каталог + полки. Берем обезличенные данные от наших партнеров с десятками тысяч РК.',
    ctrSearchManual:
      'Среднерыночный показатель CTR именно в Поисковой рекламе. Берем обезличенные данные от наших партнеров с десятками тысяч РК.',
    ctrPpc: 'Среднерыночный показатель CTR.',
  } as const;
  const marketBadgeTooltip =
    marketBadgeTooltipByColumnId[columnId as keyof typeof marketBadgeTooltipByColumnId];

  if (marketBadge !== undefined) {
    return (
      <ColumnHeaderBadge
        color="var(--color-primary-500)"
        title="Рынок"
        value={marketBadge}
        tooltipText={marketBadgeTooltip}
      />
    );
  }

  const maxBadge = tableMeta?.maxCpcBadge ?? '—';

  if (
    columnId === 'cpcRsAuto' ||
    columnId === 'cpcAuto' ||
    columnId === 'cpcSearchAuto' ||
    columnId === 'cpcManual' ||
    columnId === 'cpcRsManual' ||
    columnId === 'cpcSearchManual' ||
    columnId === 'cpcPpc'
  ) {
    return (
      <ColumnHeaderBadge
        color="var(--color-danger-500)"
        title="MAX"
        tooltipText={MAX_CPC_BADGE_TOOLTIP}
        value={maxBadge}
      />
    );
  }

  return null;
};

const formatSummaryValue = (
  value: number | null | undefined,
  format: CellFormat,
  fractionDigits?: number,
): string => {
  let emptyValueByFormat = '0';

  if (format === CELL_FORMAT.RUB) {
    emptyValueByFormat =
      fractionDigits !== undefined ? formatCurrencyRub(0, fractionDigits, fractionDigits) : '0 ₽';
  }

  if (format === CELL_FORMAT.PERCENT) {
    emptyValueByFormat = '0,00%';
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return emptyValueByFormat;
  }

  if (format === CELL_FORMAT.RUB) {
    if (fractionDigits !== undefined) {
      return formatCurrencyRub(value, fractionDigits, fractionDigits);
    }

    return formatCurrencyRubNullable(value) ?? emptyValueByFormat;
  }

  if (format === CELL_FORMAT.PERCENT) {
    return formatFractionPercentNullable(value, fractionDigits ?? 2) ?? emptyValueByFormat;
  }

  return formatNumber(value) ?? emptyValueByFormat;
};

const renderSummaryHeader = (
  summary: ChecklistSummary | undefined,
  fieldName: FlatRateColumnConfig['fieldName'],
  format: CellFormat,
  fractionDigits?: number,
) => {
  const value = summary?.[fieldName];
  return (
    <div className="w-full text-center">{formatSummaryValue(value, format, fractionDigits)}</div>
  );
};

const getChecklistSummary = (
  tableMeta: TableMeta<ChecklistRow> | undefined,
): ChecklistSummary | undefined =>
  (tableMeta as (TableMeta<ChecklistRow> & { checklistSummary?: ChecklistSummary }) | undefined)
    ?.checklistSummary;

const createCtrCombinedColumn = (
  config: FlatRateColumnConfig,
  showHeaderBadge: boolean = true,
  headerBgClass: string = AUTO_TONES.headerSubBgClass,
) => {
  const headerClass = clsx(headerBgClass, STYLES.headerSub);
  const thClassName = clsx(STYLES.thBase, headerBgClass);

  return columnHelper.accessor((row: ChecklistRow) => row[config.fieldName], {
    id: config.id,
    header: (ctx) => (
      <div className="relative flex flex-col h-full w-full" data-column-id={config.id}>
        {showHeaderBadge ? renderColumnBadge(config.id, ctx.table.options.meta) : null}
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle(
            config.name,
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerClass)}>
          {renderSummaryHeader(
            getChecklistSummary(ctx.table.options.meta),
            config.fieldName,
            CELL_FORMAT.PERCENT,
            2,
          )}
        </div>
      </div>
    ),
    size: 100,
    enableSorting: false,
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
      let diffClassName = getFlatRateCtrDiffClassName(diffValue);

      if (config.subjectDiffFieldName === 'ctrAutoSubjectDiff') {
        diffClassName = getFlatRateCtrAutoSubjectDiffClassName(diffValue);
      } else if (config.subjectDiffFieldName === 'ctrSearchAutoSubjectDiff') {
        diffClassName = getFlatRateCtrSearchAutoSubjectDiffClassName(diffValue);
      } else if (config.subjectDiffFieldName === 'ctrManualSubjectDiff') {
        diffClassName = getFlatRateCtrManualSubjectDiffClassName(diffValue);
      } else if (config.subjectDiffFieldName === 'ctrSearchManualSubjectDiff') {
        diffClassName = getFlatRateCtrSearchManualSubjectDiffClassName(diffValue);
      } else if (config.subjectDiffFieldName === 'ctrPpcSubjectDiff') {
        diffClassName = getFlatRateCtrPpcSubjectDiffClassName(diffValue);
      }

      return (
        <div className={clsx('flex gap-3', STYLES.cell)}>
          <span>{formatFractionPercentNullable(value)}</span>
          <span className={clsx(diffClassName, 'text-2xs')}>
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

const createStandardColumn = (
  config: FlatRateColumnConfig,
  showHeaderBadge: boolean = true,
  headerBgClass: string = AUTO_TONES.headerSubBgClass,
) => {
  const headerBgClassValue = headerBgClass;
  const headerClass = clsx(headerBgClassValue, STYLES.headerSub);
  const thClassName = clsx(STYLES.thBase, headerBgClassValue);
  const fractionDigits =
    config.fractionDigits ?? (config.format === CELL_FORMAT.PERCENT ? 2 : undefined);

  return columnHelper.accessor((row: ChecklistRow) => row[config.fieldName], {
    id: config.id,
    header: (ctx) => (
      <div className="relative flex flex-col h-full w-full" data-column-id={config.id}>
        {showHeaderBadge ? renderColumnBadge(config.id, ctx.table.options.meta) : null}
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle(
            config.name,
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerClass)}>
          {renderSummaryHeader(
            getChecklistSummary(ctx.table.options.meta),
            config.fieldName,
            config.format,
            fractionDigits,
          )}
        </div>
      </div>
    ),
    size: 80,
    enableSorting: false,
    meta: {
      thClassName,
      tdClassName: STYLES.tdBase,
      tooltipText: config.tooltip,
      showSortIcon: false,
      getExportValue: (cell) => {
        const raw = cell.getValue();
        if (typeof raw !== CELL_FORMAT.NUMBER) return '—';
        return config.format === CELL_FORMAT.RUB
          ? (formatCurrencyRubNullable(raw as number) ?? '—')
          : (formatNumber(raw as number) ?? '—');
      },
    },
    cell: (ctx) => {
      return (
        <AdvertisingStandardCell
          value={ctx.getValue()}
          format={config.format}
          fractionDigits={fractionDigits}
          fieldName={config.fieldName}
          row={ctx.row.original}
          rows={ctx.table.options.data}
          checklistMaxCpc={
            (ctx.table.options.meta as { checklistMaxCpc?: number } | undefined)?.checklistMaxCpc
          }
          className={STYLES.cell}
        />
      );
    },
  });
};

const createBlockColumns = (
  columns: FlatRateColumnConfig[],
  showHeaderBadge: boolean = true,
  headerBgClass: string = AUTO_TONES.headerSubBgClass,
) =>
  columns.map((config) =>
    config.type === 'ctr'
      ? createCtrCombinedColumn(config, showHeaderBadge, headerBgClass)
      : createStandardColumn(config, showHeaderBadge, headerBgClass),
  );

const flatRateBlockColumns = createBlockColumns(FLAT_RATE_COLUMNS);
const flatRateAutoBlockColumns = createBlockColumns(FLAT_RATE_AUTO_COLUMNS, false);
const flatRateSearchAutoBlockColumns = createBlockColumns(FLAT_RATE_SEARCH_AUTO_COLUMNS);
const manualBidBlockColumns = createBlockColumns(
  MANUAL_BID_COLUMNS,
  false,
  MANUAL_TONES.headerSubBgClass,
);
const manualBidRsBlockColumns = createBlockColumns(
  MANUAL_BID_RS_COLUMNS,
  true,
  MANUAL_TONES.headerSubBgClass,
);
const manualBidSearchBlockColumns = createBlockColumns(
  MANUAL_BID_SEARCH_COLUMNS,
  true,
  MANUAL_TONES.headerSubBgClass,
);
const manualBidPpcBlockColumns = createBlockColumns(
  MANUAL_BID_PPC_COLUMNS,
  true,
  PPC_TONES.headerSubBgClass,
);

const flatRateAutoGroupColumn = columnHelper.group({
  id: 'flat_rate_auto',
  header: 'Единая ставка',
  meta: {
    thClassName: GROUP_HEADER_TH_CLASSNAME.auto,
  },
  columns: flatRateAutoBlockColumns,
});

const flatRateGroupColumn = columnHelper.group({
  id: 'flat_rate',
  header: 'Рекомендательные полки',
  meta: {
    thClassName: GROUP_HEADER_TH_CLASSNAME.auto,
  },
  columns: flatRateBlockColumns,
});

const flatRateSearchAutoGroupColumn = columnHelper.group({
  id: 'flat_rate_search_auto',
  header: 'Поиск + Каталог',
  meta: {
    thClassName: GROUP_HEADER_TH_CLASSNAME.auto,
  },
  columns: flatRateSearchAutoBlockColumns,
});

const manualBidGroupColumn = columnHelper.group({
  id: 'manual_bid',
  header: 'Ручная ставка',
  meta: {
    thClassName: GROUP_HEADER_TH_CLASSNAME.manual,
  },
  columns: manualBidBlockColumns,
});

const manualBidRsGroupColumn = columnHelper.group({
  id: 'manual_bid_rs',
  header: 'Рекомендательные полки',
  meta: {
    thClassName: GROUP_HEADER_TH_CLASSNAME.manual,
  },
  columns: manualBidRsBlockColumns,
});

const manualBidSearchGroupColumn = columnHelper.group({
  id: 'manual_bid_search',
  header: 'Поиск + Каталог',
  meta: {
    thClassName: GROUP_HEADER_TH_CLASSNAME.manual,
  },
  columns: manualBidSearchBlockColumns,
});

const manualBidPpcGroupColumn = columnHelper.group({
  id: 'manual_bid_ppc',
  header: 'Оплата за клик',
  meta: {
    thClassName: GROUP_HEADER_TH_CLASSNAME.ppc,
  },
  columns: manualBidPpcBlockColumns,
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

export const manualBidAutoBlock = {
  id: 'manual_bid_auto',
  columns: [manualBidGroupColumn] as ColumnDef<ChecklistRow>[],
};

export const manualBidBlock = {
  id: 'manual_bid',
  section: {
    id: 'manual_bid_section',
    label: 'Ручная ставка',
    barColor: 'var(--color-sky-100)',
    defaultExpanded: true,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: [
      ...MANUAL_BID_RS_COLUMNS.map((c) => c.id),
      ...MANUAL_BID_SEARCH_COLUMNS.map((c) => c.id),
    ],
  },
  columns: [manualBidRsGroupColumn] as ColumnDef<ChecklistRow>[],
};

export const manualBidSearchBlock = {
  id: 'manual_bid_search',
  columns: [manualBidSearchGroupColumn] as ColumnDef<ChecklistRow>[],
};

export const manualBidPpcBlock = {
  id: 'manual_bid_ppc',
  section: {
    id: 'manual_bid_ppc_section',
    label: 'Оплата за клик',
    barColor: 'var(--color-sand-100)',
    defaultExpanded: true,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: MANUAL_BID_PPC_COLUMNS.map((c) => c.id),
  },
  columns: [manualBidPpcGroupColumn] as ColumnDef<ChecklistRow>[],
};
