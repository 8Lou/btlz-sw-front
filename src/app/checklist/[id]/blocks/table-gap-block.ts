import { createColumnHelper } from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import type { ChecklistTableBlock } from './types';
import type { ChecklistRow } from '../model/ChecklistRow';

export const TABLE_BLOCK_GAP_PX = 12;

const columnHelper = createColumnHelper<ChecklistRow>();

/** Пустая колонка между блоками чеклиста. */
export function createTableGapBlock(suffix: string): ChecklistTableBlock<ChecklistRow> {
  const id = `table_gap_${suffix}`;
  return {
    id,
    columns: [
      columnHelper.display({
        id: `${id}_col`,
        size: TABLE_BLOCK_GAP_PX,
        minSize: TABLE_BLOCK_GAP_PX,
        maxSize: TABLE_BLOCK_GAP_PX,
        enableSorting: false,
        header: () => null,
        cell: () => null,
        meta: {
          isBlockGap: true,
          thClassName:
            '!p-0 !border-0 !bg-transparent !shadow-none !min-w-0 pointer-events-none border-x! border-gray-600!',
          tdClassName:
            '!p-0 !border-0 !bg-transparent !min-w-0 !shadow-none pointer-events-none border-x! border-gray-600!',
          getExportValue: () => '',
          disableCellSelection: true,
          disableMouseCellSelection: true,
        },
      }) as ColumnDef<ChecklistRow>,
    ],
  };
}
