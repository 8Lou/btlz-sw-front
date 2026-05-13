import type { ColumnDef } from '@tanstack/react-table';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { ChecklistTableBlock } from '../types';
import { formatNumber, formatPercent, formatValueOrDash } from '@/utils/format';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';

const colorScale = COLOR_SCALES.checklist([0, 1]);
const getOpenCardDynamicClassName = (value: number | null | undefined): string => {
  if (typeof value !== 'number' || Number.isNaN(value)) return 'text-gray-500';

  if (value > 0) return 'text-green-500';

  if (value < 0) return 'text-red-500';

  return 'text-gray-500';
};

const openCardCountColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'openCardCount',
  header: 'Всего кликов',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'h-10! p-0! text-center! font-sans! text-sm!',
    tdStyles: (row) => ({
      background: colorScale(row.openCardCount?.gradientValue ?? 0),
    }),
  },
  cell: ({ row }) => {
    const counts = formatValueOrDash(
      typeof row.original.openCardCount?.value === 'number'
        ? row.original.openCardCount.value
        : null,
      (v) => formatNumber(v),
    );
    const dynamicValue = row.original.openCardDynamic;
    const dynamicRaw = formatValueOrDash(
      typeof row.original.openCardDynamic === 'number' ? row.original.openCardDynamic : null,
      (v) => formatPercent(v, 0),
    );
    const dynamic =
      dynamicRaw === '—' ? dynamicRaw : dynamicRaw.startsWith('-') ? dynamicRaw : `+${dynamicRaw}`;
    const dynamicClassName = getOpenCardDynamicClassName(dynamicValue);

    return (
      <div className="flex justify-center items-center h-full w-full tabular-nums">
        <div className="flex items-center gap-1">
          <span className="inline-flex w-[39px] justify-center">{counts}</span>
          <span className={`inline-flex w-[29px] justify-center text-2xs ${dynamicClassName}`}>
            {dynamic}
          </span>
        </div>
      </div>
    );
  },
});

const organicPercentColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'organicPercent',
  header: '% органики',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'h-10! p-0! text-center! font-sans! text-sm!',
    tdStyles: (row) => ({
      background: colorScale(row.organicPercent?.gradientValue ?? 0),
    }),
  },
  cell: ({ row }) => (
    <div className="flex justify-center text-center items-center h-full w-full">
      {formatValueOrDash(
        typeof row.original.organicPercent?.value === 'number'
          ? row.original.organicPercent.value
          : null,
        (v) => formatPercent(v, 0),
      )}
    </div>
  ),
});

// TODO: на 15 апреля это поле ещё не приходит с бэка. Когда будет исправлено, убрать опциональность
const avgPositionColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'avgPosition',
  header: 'Средняя позиция',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdClassName: 'bg-white! h-10! p-0! text-center! font-sans! text-sm!',
  },
  cell: ({ row }) => (
    <div className="flex justify-center text-center items-center h-full w-full">
      {formatNumber(row.original.avgPosition)}
    </div>
  ),
});

export const trafficBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'traffic',
  columns: [openCardCountColumn, organicPercentColumn, avgPositionColumn],
};
