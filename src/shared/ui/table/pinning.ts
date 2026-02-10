import { Column, RowData, Table } from '@tanstack/react-table';
import clsx from 'clsx';
import { CSSProperties, useMemo } from 'react';

export const getPinningClassesAndStyles = <TRowData extends RowData>(
  column: Column<TRowData>,
): { className: string; style: CSSProperties } => {
  const isPinned = column.getIsPinned();
  const style: CSSProperties = {
    left: isPinned === 'left' ? `${column.getStart('left')}px` : undefined,
    right: isPinned === 'right' ? `${column.getAfter('right')}px` : undefined,
    width: column.getSize(),
    zIndex: isPinned ? 10 : 0,
  };

  const className = clsx({
    sticky: !!isPinned,
    'pinned-left': isPinned === 'left',
    'pinned-right': isPinned === 'right',
    relative: !isPinned,
  });

  return { className, style };
};

export const useLeftStickyOffset = <TRowData extends RowData>(table: Table<TRowData>) => {
  return useMemo(() => {
    const leftColumn = table
      .getLeftHeaderGroups()
      .flatMap((g) => g.headers)
      .filter((h) => h.column.getIsPinned() === 'left')
      .pop();
    return leftColumn ? leftColumn.getStart('left') + leftColumn.getSize() : undefined;
  }, [table]);
};
