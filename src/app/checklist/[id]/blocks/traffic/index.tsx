import type { ColumnDef } from '@tanstack/react-table';
import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { ChecklistTableBlock } from '../types';
import { formatNumber, formatPercent } from '@/utils/format';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';

const colorScale = COLOR_SCALES.checklist([0, 1]);

const openCardCountColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'openCardCount',
  header: 'Всего кликов',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdStyles: (row) => ({
      background: colorScale(row.openCardCount.gradientValue),
    }),
  },
  cell: ({ row }) => {
    const counts = formatNumber(row.original.openCardCount.value);
    const dynamicRaw = formatPercent(row.original.openCardDynamic, 0);
    const dynamic = dynamicRaw.startsWith('-') ? dynamicRaw : `+${dynamicRaw}`;
    return (
      <div className="flex gap-2.5 items-center">
        {counts} <span className="text-2xs">{dynamic}</span>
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
    tdStyles: (row) => ({
      background: colorScale(row.organicPercent.gradientValue),
    }),
  },
  cell: ({ row }) => formatPercent(row.original.organicPercent.value, 0),
});

// TODO: на 15 апреля это поле ещё не приходит с бэка. Когда будет исправлено, убрать опциональность
const avgPositionColumn: ColumnDef<ChecklistRow> = columnHelper.display({
  id: 'avgPosition',
  header: 'Средняя позиция',
  size: 80,
  meta: {
    thClassName:
      '[&::before]:hidden border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
    tdStyles: (row) => ({
      background: colorScale(row.avgPosition?.gradientValue ?? 0.5),
    }),
  },
  cell: ({ row }) => formatNumber(row.original.avgPosition?.value ?? 4000),
});

export const trafficBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'notes',
  columns: [openCardCountColumn, organicPercentColumn, avgPositionColumn],
};
