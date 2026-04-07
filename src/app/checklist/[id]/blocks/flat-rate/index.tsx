import type { ColumnDef } from '@tanstack/react-table';
import clsx from 'clsx';
import { ColumnOverlay } from '@/shared/ui/table';
import {
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumber,
} from '@/utils/format';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import { ChecklistColumnSumHeader } from '@/app/checklist/[id]/ui/ChecklistColumnSumHeader';
import type { AggregateHeaderFormat } from '@/shared/ui/table/plugins/ColumnAggregateHeader';
import type { CellFormat } from '@/shared/ui/table/cells/editable';
import type { FlatRateColumnConfig } from './config';
import { FLAT_RATE_COLUMNS } from './config';

const STYLES = {
  headerMain: clsx(
    'h-8.75! flex items-center justify-center font-semibold text-sm whitespace-pre-line',
    'leading-[120%]',
  ),
  headerSub: clsx('h-8.75 flex items-center justify-center font-medium text-sm', 'leading-[100%]'),
  cell: clsx('w-full h-full flex items-center justify-center'),
  thBase: clsx('bg-yellow-200! font-sans! p-0! [&::before]:hidden', 'flex flex-col'),
  tdBase: clsx('h-10! p-0! text-center! font-sans! text-sm!'),
} as const;

const createCtrCombinedColumn = (config: FlatRateColumnConfig) => {
  const headerBgClass = '!bg-yellow-100';
  const headerClass = clsx(headerBgClass, STYLES.headerSub);
  const thClassName = clsx(STYLES.thBase, headerBgClass);

  return columnHelper.accessor((row: ChecklistRow) => row.ctrRsAuto, {
    id: config.id,
    header: () => (
      <div className="flex flex-col h-full w-full" data-column-id={config.id}>
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>{config.name}</div>
        <div className={clsx(headerClass)}>
          <ChecklistColumnSumHeader
            accessor="ctrRsAuto"
            format="fractionPercent"
            fractionDigits={2}
            className="w-full text-center"
          />
        </div>
      </div>
    ),
    size: 100,
    enableSorting: false,
    meta: {
      tooltipText: config.tooltip,
      thClassName,
      tdClassName: STYLES.tdBase,
      getExportValue: (cell) => {
        const raw = cell.getValue();
        if (typeof raw !== 'number') return '';
        return formatFractionPercentNullable(raw) ?? '';
      },
    },
    cell: (ctx) => {
      const raw = ctx.getValue();
      const value = typeof raw === 'number' ? raw : null;
      const diffRaw = ctx.row.original.ctrRsAutoSubjectDiff;
      const diffValue = typeof diffRaw === 'number' ? diffRaw : null;

      return (
        <div className={clsx('!bg-gray-light flex gap-3', STYLES.cell)}>
          <span>{formatFractionPercentNullable(value)}</span>
          <span className="text-red-500 text-[10px]">
            {formatFractionPercentNullable(diffValue)}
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
    header: () => (
      <div className="flex flex-col h-full w-full" data-column-id={config.id}>
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>{config.name}</div>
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
    enableSorting: false,
    meta: {
      thClassName,
      tdClassName: STYLES.tdBase,
      tooltipText: config.tooltip,
      getExportValue: (cell) => {
        const raw = cell.getValue();
        if (typeof raw !== CELL_FORMAT.NUMBER) return '';
        return config.format === CELL_FORMAT.RUB
          ? (formatCurrencyRubNullable(raw as number) ?? '')
          : (formatNumber(raw as number) ?? '');
      },
    },
    cell: (ctx) => {
      const raw = ctx.getValue();
      const value = typeof raw === CELL_FORMAT.NUMBER ? (raw as number) : null;
      const formattedValue =
        config.format === CELL_FORMAT.RUB ? formatCurrencyRubNullable(value) : formatNumber(value);

      return <div className={clsx('!bg-gray-light', STYLES.cell)}>{formattedValue}</div>;
    },
  });
};

const flatRateBlockColumns = FLAT_RATE_COLUMNS.map((config) =>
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

interface Props {
  containerEl: HTMLDivElement | null;
  columnId: string;
  color: string;
  value: string | number;
  title?: string;
  className?: string;
}

export function ColumnBadge({ containerEl, columnId, color, value, title, className }: Props) {
  return (
    <ColumnOverlay
      containerEl={containerEl}
      columnId={columnId}
      width={76}
      color={color}
      title={title}
      className={className}
    >
      {value}
    </ColumnOverlay>
  );
}

export const flatRateBlock = {
  id: 'flat_rate',
  section: {
    id: 'flat_rate_section',
    label: 'Единая ставка',
    barColor: 'var(--color-yellow-200)',
    defaultExpanded: true,
    barMarginLeft: 0,
    barHeaderHeight: 105,
    columnIds: FLAT_RATE_COLUMNS.map((c) => c.id),
  },
  columns: [flatRateGroupColumn] as ColumnDef<ChecklistRow>[],
};
