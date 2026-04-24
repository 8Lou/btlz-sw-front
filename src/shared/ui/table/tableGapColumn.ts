import clsx from 'clsx';
import type { ColumnDef, RowData } from '@tanstack/react-table';

export const TABLE_BLOCK_GAP_PX = 12;

type TableGapColumnOptions = {
  borderClassName?: string;
};

export function createTableGapColumn<TData extends RowData>(
  id: string,
  options: TableGapColumnOptions = {},
): ColumnDef<TData> {
  const borderClassName = options.borderClassName ?? 'border-x! border-gray-600!';

  return {
    id,
    size: TABLE_BLOCK_GAP_PX,
    minSize: TABLE_BLOCK_GAP_PX,
    maxSize: TABLE_BLOCK_GAP_PX,
    enableSorting: false,
    header: () => null,
    cell: () => null,
    meta: {
      isBlockGap: true,
      isSeparator: true,
      thClassName: clsx(
        '!p-0 !border-0 !bg-transparent !shadow-none !min-w-0 pointer-events-none bg-white!',
        borderClassName,
      ),
      tdClassName: clsx(
        '!p-0 !border-0 !bg-transparent !min-w-0 !shadow-none pointer-events-none',
        borderClassName,
      ),
      getExportValue: () => '',
      disableCellSelection: true,
      disableMouseCellSelection: true,
    },
  };
}
