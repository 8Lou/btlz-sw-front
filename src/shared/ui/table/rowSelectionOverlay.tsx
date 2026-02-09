import { clsx } from 'clsx';
import { memo } from 'react';

export const RowSelectionOverlay = memo(function RowSelectionOverlay({
  rowIndex,
}: {
  rowIndex: number;
}) {
  return (
    <div
      className={clsx(
        'before:absolute before:inset-0 before:pointer-events-none before:w-full before:z-9999 before:content-[""] before:border-primary before:border-b before:border-t before:bg-[var(--color-primary-500)1A]',
        rowIndex > 0 && 'before:-top-px before:h-[calc(100%+1px)]',
        rowIndex === 0 && 'before:h-full',
      )}
    />
  );
});
