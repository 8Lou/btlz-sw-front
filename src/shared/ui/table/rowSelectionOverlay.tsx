import { clsx } from 'clsx';

export const rowSelectionOverlayClassName = (rowIndex: number) =>
  clsx(
    'before:absolute before:inset-0 before:pointer-events-none before:w-full before:z-9999 before:content-[""] before:border-primary-500 before:border-b before:border-t before:bg-primary-500/10',
    rowIndex > 0 && 'before:-top-px before:h-[calc(100%+1px)]',
    rowIndex === 0 && 'before:h-full',
  );
