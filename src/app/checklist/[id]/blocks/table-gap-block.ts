import clsx from 'clsx';
import type { ChecklistTableBlock } from './types';
import type { ChecklistRow } from '../model/ChecklistRow';
import { createTableGapColumn } from '@/shared/ui/table';

type TableGapBlockOptions = {
  showLeftLine?: boolean;
  showRightLine?: boolean;
};

const getGapBorderClassName = ({
  showLeftLine = true,
  showRightLine = true,
}: TableGapBlockOptions) => {
  if (showLeftLine && showRightLine) {
    return 'border-x! border-gray-600!';
  }

  if (showLeftLine) {
    return 'border-l! border-gray-600!';
  }

  if (showRightLine) {
    return 'border-r! border-gray-600!';
  }

  return '';
};

/** Пустая колонка между блоками чеклиста. */
export function createTableGapBlock(
  suffix: string,
  options: TableGapBlockOptions = {},
): ChecklistTableBlock<ChecklistRow> {
  const id = `table_gap_${suffix}`;
  const borderClassName = getGapBorderClassName(options);
  const baseColumn = createTableGapColumn<ChecklistRow>(`${id}_col`);

  return {
    id,
    columns: [
      {
        ...baseColumn,
        meta: {
          ...baseColumn.meta,
          thClassName: clsx(
            '!p-0 !border-0 !bg-transparent !shadow-none !min-w-0 pointer-events-none',
            borderClassName,
          ),
          tdClassName: clsx(
            '!p-0 !border-0 !bg-transparent !min-w-0 !shadow-none pointer-events-none',
            borderClassName,
          ),
        },
      },
    ],
  };
}
