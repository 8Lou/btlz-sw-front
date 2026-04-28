/**
 * TODO: Этот блок почти полностью скопирован с ../advertising-block
 * Не был вынесен в shared слой для сохранения KISS
 * В будущем должен быть проведен рефакторинг для сохранения DRY
 */

import type { ColumnDef, TableMeta } from '@tanstack/react-table';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { ChecklistTableBlock } from '../types';
import {
  formatCurrencyRub,
  formatCurrencyRubNullable,
  formatFractionPercentNullable,
  formatNumber,
  formatValueOrDash,
} from '@/utils/format';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';
import clsx from 'clsx';
import SortIcon from '@/shared/ui/table/SortIcon';
import { CELL_FORMAT, CellFormat } from '@/app/planning/month/[id]/blocks/constants';
import { ChecklistSummary } from '../../model/checklist.types';
import { TruncatedTextWithTooltip } from '@/shared/ui/tooltip';

const STYLES = {
  headerSub: 'h-8.75 flex items-center justify-center font-medium text-sm leading-[100%]',
  cell: 'w-full h-full flex items-center justify-center',
} as const;

const colorScale = COLOR_SCALES.checklist([0, 1]);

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

const renderSummaryHeader = (
  summary: ChecklistSummary | undefined,
  fieldName: keyof ChecklistSummary,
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

const openCardCountJamColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'openCardCountJam',
  header: (ctx) => {
    const headerBgClass = 'bg-red-50';
    const headerClass = clsx(headerBgClass, STYLES.headerSub);

    return (
      <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle(
            'Клики',
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerClass)}>
          {renderSummaryHeader(
            getChecklistSummary(ctx.table.options.meta),
            'openCardCountJam',
            CELL_FORMAT.NUMBER,
            2,
          )}
        </div>
      </div>
    );
  },
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0!',
    tdStyles: (row) => ({
      background: colorScale(row.openCardCountJam?.gradientValue ?? 0),
    }),
    tooltipText: 'Общее количество кликов',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center">
        {formatValueOrDash(
          typeof row.original.openCardCountJam?.value === 'number'
            ? row.original.openCardCountJam.value
            : null,
          (v) => formatNumber(v),
        )}
      </div>
    );
  },
});

const externalCostsColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'externalCosts',
  header: (ctx) => {
    const headerBgClass = 'bg-red-50';
    const headerClass = clsx(headerBgClass, STYLES.headerSub);

    return (
      <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
        <div className={clsx(headerClass, 'border-b! border-gray-300!')}>
          {renderSortableHeaderTitle(
            'Расходы',
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerClass)}>
          {renderSummaryHeader(
            getChecklistSummary(ctx.table.options.meta),
            'externalCosts',
            CELL_FORMAT.RUB,
            0,
          )}
        </div>
      </div>
    );
  },
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0! bg-white!',
    tooltipText: 'Общий объем расходов',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center">
        {formatValueOrDash(row.original.externalCosts, (v) => formatCurrencyRubNullable(v, 0, 0))}
      </div>
    );
  },
});

const externalSourcesColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'externalSources',
  header: 'Источники',
  size: 116,
  meta: {
    thClassName:
      '[&::before]:hidden bg-red-50 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0! bg-white!',
    tooltipText: 'Источник расходов',
  },
  cell: ({ row }) => {
    const rawSources = row.original.externalSources;
    const text =
      Array.isArray(rawSources) && rawSources.length === 0
        ? '—'
        : typeof rawSources === 'string' && rawSources.trim() === ''
          ? '—'
          : String(rawSources ?? '—');

    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        <TruncatedTextWithTooltip
          text={text}
          position="bottom"
          className="line-clamp-1! [overflow-wrap:anywhere] text-left"
        ></TruncatedTextWithTooltip>
      </div>
    );
  },
});

const externalGroupColumn = columnHelper.group({
  id: 'externalGroup',
  header: 'Внешка',
  meta: {
    thClassName:
      'bg-red-50! [&::before]:hidden border-b! border-b-gray-300! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
  },
  columns: [openCardCountJamColumn, externalCostsColumn, externalSourcesColumn],
});

export const externalBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'external',
  columns: [externalGroupColumn],
};
