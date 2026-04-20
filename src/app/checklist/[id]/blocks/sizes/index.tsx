import { columnHelper } from '@/app/checklist/[id]/columns/utils';
import { ChecklistDay, ChecklistStockDay } from '@/app/checklist/[id]/model/checklist.types';
import { ChecklistTableBlock } from '../types';

const getColor = (stock: number) => {
  if (stock < 20) {
    return 'var(--color-cell-negative)';
  }
  if (stock <= 50) {
    return 'var(--color-cell-warning)';
  }
  return '';
};

const getSizes = (stockDays: ChecklistStockDay[]) => {
  return Array.from<string>(
    stockDays.reduce((acc, row) => {
      if (!row.stocksSizes) return acc;
      Object.keys(row.stocksSizes).forEach((k) => acc.add(k));
      return acc;
    }, new Set<string>()),
  );
};

const buildSizeColumn = (size: string, stockDays: ChecklistStockDay[]) => {
  return columnHelper.display({
    id: `sizes${size}`,
    header: size,
    size: 80,
    cell: ({ row }) => stockDays[row.index].stocksSizes[size],
    meta: {
      thClassName: 'bg-purple-100 border-b! border-b-gray-600!',
      tdStyles: (_data, _table, row) => ({
        background: getColor(stockDays[row.index].stocksSizes[size]),
      }),
    },
  });
};

const buildColumns = (stockDays: ChecklistStockDay[]) => {
  const sizes = getSizes(stockDays);
  return sizes.map((size) => buildSizeColumn(size, stockDays));
};

export const buildSizesBlock: (
  stockDays?: ChecklistStockDay[],
) => ChecklistTableBlock<ChecklistDay> = (stockDays) => {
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
