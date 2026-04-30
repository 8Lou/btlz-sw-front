import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { TableMeta, type ColumnDef } from '@tanstack/react-table';
import { ChecklistTableBlock } from '../types';
import { formatCurrencyRubNullable, formatPercent, formatValueOrDash } from '@/utils/format';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import clsx from 'clsx';
import { renderSummaryHeader, getChecklistSummary, renderSortableHeaderTitle } from './utils';
import { ColumnHeaderBadge } from '@/shared/ui/table';
import { ChecklistSummary } from '../../model/checklist.types';
import { COLOR_SCALE_COLORS, COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';

type DrrTableMeta = TableMeta<ChecklistRow> & {
  checklistSummary?: ChecklistSummary;
  maxDrr?: string;
};

const STYLES = {
  header: 'h-17.5 flex items-center justify-center font-medium text-sm leading-[100%]',
  headerSub: 'h-8.5 flex items-center justify-center font-medium text-sm leading-[100%]',
} as const;

export const advPercentScale = COLOR_SCALES.threshold([
  { lte: 0.5, color: COLOR_SCALE_COLORS.cell.positive },
  { gt: 0.5, color: COLOR_SCALE_COLORS.cell.negative },
]);

const MAX_DRR_BADGE_TOOLTIP =
  'MAX ДРР. \nПредельная доля рекламных расходов, при которой товар остается безубыточным.';

const advPercentColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'advPercent',
  header: (ctx) => {
    const headerBgClass = 'bg-water-300';
    const headerClass = clsx(headerBgClass, STYLES.header);
    const headerSubClass = clsx(headerBgClass, STYLES.headerSub);
    const summary = renderSummaryHeader(
      getChecklistSummary(ctx.table.options.meta),
      'advPercent',
      CELL_FORMAT.PERCENT,
      2,
    );

    return (
      <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
        <div className="absolute top-8.5 w-full" data-column-id="openCardCount">
          <ColumnHeaderBadge
            color="var(--color-danger-500)"
            title="MAX"
            tooltipText={MAX_DRR_BADGE_TOOLTIP}
            value={(ctx.table.options.meta as DrrTableMeta)?.maxDrr ?? '—'}
          />
        </div>
        <div className={clsx(headerClass, 'border-b! border-b-gray-300!')}>
          {renderSortableHeaderTitle(
            'ДРР',
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerSubClass)}>{summary}</div>
      </div>
    );
  },
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden overflow-visible border-l! border-l-gray-600! bg-water-300 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0! border-l! border-l-gray-600!',
    tooltipText:
      'Сумма отзывов с оценкой 3* и ниже включительно, за крайние 5 отзывов. \nЕсли товар находится в склейке с другими товарами, то система будет учитывать отзывы именно из склейки - именно так, как видит покупатель',
    tdStyles: (row) => ({
      background: advPercentScale(row.advPercent?.gradientValue ?? 0),
    }),
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatValueOrDash(
          typeof row.original.advPercent?.value === 'number' ? row.original.advPercent.value : null,
          (v) => formatPercent(v, 2),
        )}
      </div>
    );
  },
});

const advSumColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'advSum',
  header: (ctx) => {
    const headerBgClass = 'bg-water-300';
    const headerClass = clsx(headerBgClass, STYLES.header);
    const headerSubClass = clsx(headerBgClass, STYLES.headerSub);
    const summary = renderSummaryHeader(
      getChecklistSummary(ctx.table.options.meta),
      'advSumAuto',
      CELL_FORMAT.RUB,
      0,
    );

    return (
      <div className="relative flex flex-col h-full w-full" data-column-id="openCardCount">
        <div className={clsx(headerClass, 'border-b! border-b-gray-300!')}>
          {renderSortableHeaderTitle(
            'ДРР, р.',
            ctx.column.getIsSorted() || 'none',
            ctx.column.getCanSort(),
          )}
        </div>
        <div className={clsx(headerSubClass)}>{summary}</div>
      </div>
    );
  },
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden bg-water-300 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'p-0! bg-white!',
    tooltipText: 'Сумма рекламных расходов за день, по всем рекламным кампаниям и внешнему трафику',
  },
  cell: ({ row }) => {
    return (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {formatValueOrDash(row.original.advSum, (v) => formatCurrencyRubNullable(v, 0, 0))}
      </div>
    );
  },
});

export const drrBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'drr',
  columns: [advPercentColumn, advSumColumn],
};
