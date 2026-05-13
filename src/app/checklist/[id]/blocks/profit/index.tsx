import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import { type ColumnDef } from '@tanstack/react-table';
import { ChecklistTableBlock } from '../types';
import { createColorScale } from '@/shared/ui/table/cells/colorScale';
import { formatCurrencyRubNullable, formatValueOrDash } from '@/utils/format';
import type { GradientValue } from '@/app/checklist/[id]/model/checklist.types';
import { unwrapChecklistNumeric } from '@/app/checklist/[id]/model/unwrapChecklistNumeric';

const avgPriceColorScale = createColorScale({
  colors: ['#E7F8EC', '#57BB8A'],
  breakpoints: [0, 1],
});

const getGradientField = (row: ChecklistRow, fieldName: string): GradientValue | null => {
  const rawValue = row[fieldName as keyof ChecklistRow];

  if (typeof rawValue !== 'object' || rawValue === null) return null;

  const candidate = rawValue as Partial<GradientValue>;

  if (typeof candidate.value !== 'number' || !Number.isFinite(candidate.value)) return null;

  if (typeof candidate.gradientValue !== 'number' || !Number.isFinite(candidate.gradientValue))
    return null;

  return candidate as GradientValue;
};

const profitColumns = [
  columnHelper.accessor('avgPrice', {
    id: 'avg_price',
    header: 'Цена до СПП',
    size: 80,
    meta: {
      thClassName:
        '[&::before]:hidden bg-green-200 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
      tdClassName: 'p-0!',
      tooltipText: 'Суммарные расходы на 1 единицу товара за 1 день',
    },
    cell: ({ row }) => {
      const avgPrice = getGradientField(row.original, 'avgPrice');
      const value = avgPrice?.value ?? null;
      const ratio = avgPrice?.gradientValue ?? null;
      const cellBackgroundColor =
        ratio !== null ? avgPriceColorScale(Math.max(0, Math.min(1, ratio))) : '#fff';

      return (
        <div
          className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden"
          style={{ backgroundColor: cellBackgroundColor }}
        >
          {formatValueOrDash(value, (v) => formatCurrencyRubNullable(v))}
        </div>
      );
    },
  }),
  columnHelper.accessor('unitExpenses', {
    id: 'unit_expenses',
    header: 'Расходы\n' + 'на 1 шт',
    size: 100,
    meta: {
      thClassName:
        '[&::before]:hidden bg-green-200 border-b! border-b-gray-600! h-full! font-sans! font-medium! text-sm! leading-[120%]! text-center! p-0! flex items-center justify-center',
      tdClassName: 'p-0!',
      tooltipText: 'Цена, по который с нами, как с селлерами, рассчитывается ВБ',
    },
    cell: ({ row }) => {
      const unitExpenses = unwrapChecklistNumeric(row?.original?.unitExpenses) ?? null;

      return (
        <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden bg-white!">
          {formatValueOrDash(unitExpenses, (v) => formatCurrencyRubNullable(v))}
        </div>
      );
    },
  }),
];

const profitColumnIds = ['avg_price', 'unit_expenses'];

export const profitBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'profit',
  section: {
    id: 'profit_section',
    label: 'Прибыль',
    barColor: 'var(--color-green-200)',
    defaultExpanded: true,
    barHeaderHeight: 105,
    columnIds: profitColumnIds,
  },
  columns: profitColumns as ColumnDef<ChecklistRow>[],
};
