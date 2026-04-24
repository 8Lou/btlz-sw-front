import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistDay } from '@/app/checklist/[id]/model/checklist.types';
import { ChecklistTableBlock } from '../types';

const getColor = (stock: number) => {
  if (stock < 20) {
    return 'var(--color-cell-negative)';
  }
  if (stock <= 50) {
    return 'var(--color-cell-warning)';
  }
  //TODO var(--color-background) белый цвет, нужен рефактор по неймингу всех цветов
  return 'var(--color-background)';
};

const getSizes = (stockDays: ChecklistDay[]) => {
  return Array.from<string>(
    stockDays.reduce((acc, row) => {
      if (!row.stocksSizes) return acc;
      Object.keys(row.stocksSizes).forEach((k) => acc.add(k));
      return acc;
    }, new Set<string>()),
  );
};

const buildSizeColumn = (size: string) => {
  return columnHelper.display({
    id: `sizes${size}`,
    header: size,
    size: 80,
    cell: ({ row }) => (
      <div className="w-full h-full flex gap-2.5 justify-center items-center overflow-hidden">
        {row.original.stocksSizes[size]}
      </div>
    ),
    meta: {
      thClassName: 'bg-purple-100 border-b! border-b-gray-600!',
      tdClassName: 'p-0!',
      tdStyles: (data) => ({
        background: getColor(data.stocksSizes[size]),
      }),
    },
  });
};

const buildColumns = (stockDays: ChecklistDay[]) => {
  const sizes = getSizes(stockDays);
  return sizes.map((size) => buildSizeColumn(size));
};

export const buildSizesBlock: (stockDays?: ChecklistDay[]) => ChecklistTableBlock<ChecklistDay> = (
  stockDays,
) => {
  const COLUMNS = buildColumns(stockDays ?? []);
  return {
    id: 'sizes',
    section: {
      id: 'sizes_section',
      label: 'Размеры',
      barColor: 'var(--color-gray-500)',
      fontColor: 'var(--color-text-white)',
      defaultExpanded: true,
      barHeaderHeight: 105,
      columnIds: COLUMNS.map((c) => c.id!),
    },
    columns: COLUMNS,
  };
};
