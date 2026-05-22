import { UnitRow } from '@/app/unit/[id]/model';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';
import {
  ColumnDef,
  GroupColumnDef,
  RowData,
  VisibilityState,
  createColumnHelper,
} from '@tanstack/react-table';

export const columnHelper = createColumnHelper<UnitRow>();

export const separator = (name: string) =>
  columnHelper.display({
    id: name,
    header: () => <></>,
    cell: () => <></>,
    size: 16,
    minSize: 16,
    maxSize: 16,
    enableSorting: false,
    enableResizing: false,
    enableHiding: false,
    meta: {
      isSeparator: true,
    },
  });

type FlatColumnDescriptor = {
  id: string;
  isSeparator: boolean;
  enableHiding: boolean;
};

function getColumnId<TData extends RowData>(columnDef: ColumnDef<TData>): string | null {
  if ('id' in columnDef && typeof columnDef.id === 'string') {
    return columnDef.id;
  }

  if ('accessorKey' in columnDef && typeof columnDef.accessorKey === 'string') {
    return columnDef.accessorKey;
  }

  return null;
}

function flattenColumnDefs<TData extends RowData>(
  columnDefs: ColumnDef<TData>[],
): FlatColumnDescriptor[] {
  return columnDefs.flatMap((columnDef) => {
    const nestedColumns = (columnDef as GroupColumnDef<TData>).columns;

    if (nestedColumns?.length) {
      return flattenColumnDefs(nestedColumns);
    }

    const id = getColumnId(columnDef);

    if (!id) {
      return [];
    }

    return [
      {
        id,
        isSeparator: Boolean(columnDef.meta?.isSeparator),
        enableHiding: columnDef.enableHiding ?? true,
      },
    ];
  });
}

export function normalizeUnitColumnVisibility<TData extends RowData>(
  columnDefs: ColumnDef<TData>[],
  columnVisibility: VisibilityState,
): VisibilityState {
  const flatColumns = flattenColumnDefs(columnDefs);
  const normalizedVisibility: VisibilityState = { ...columnVisibility };

  flatColumns.forEach((col) => {
    if (!col.isSeparator && col.enableHiding === false) {
      normalizedVisibility[col.id] = true;
    }
  });
  const isColumnVisible = (id: string) => columnVisibility[id] ?? true;

  let hasSeenVisibleData = false;
  let pendingGapId: string | null = null;

  for (const col of flatColumns) {
    if (col.isSeparator) {
      normalizedVisibility[col.id] = false;

      if (hasSeenVisibleData && pendingGapId === null) {
        pendingGapId = col.id;
      }

      continue;
    }

    if (!isColumnVisible(col.id)) {
      continue;
    }

    if (hasSeenVisibleData && pendingGapId !== null) {
      normalizedVisibility[pendingGapId] = true;
    }

    hasSeenVisibleData = true;
    pendingGapId = null;
  }

  return normalizedVisibility;
}

export const WIDTHS = {
  /** Базовая ширина колонки 80 */
  SM: 80,
  /** Базовая ширина колонки 80 */
  MD: 80,
  /** Базовая ширина колонки 100 */
  LG: 100,
  /** Базовая ширина колонки 120 */
  XL: 120,
  /** Базовая ширина колонки 172 */
  XL2: 172,
  /** Базовая ширина колонки 228 */
  XL4: 228,
};

const calcColors = {
  good: 'var(--color-cell-positive)',
  bad: 'var(--color-cell-negative)',
  warning: '#fff2cc',
};

export function getCalcBg(color: 'good' | 'bad' | 'warning') {
  return { background: calcColors[color] };
}

export function createUnitBackgroundScale(breakpoints: number[]) {
  return (value: number) => ({ background: COLOR_SCALES.unit(breakpoints)(value) });
}

export function createUnitCrBackgroundScale(breakpoints: number[]) {
  return (value: number) => ({ background: COLOR_SCALES.cr(breakpoints)(value) });
}
