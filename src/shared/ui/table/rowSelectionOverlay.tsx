import { clsx } from 'clsx';

const ROW_SELECTION_Z = 'z-[15]';
const ROW_SELECTION_BEFORE_Z = 'before:z-[15]';

export const rowSelectionOverlayClassName = (rowIndex: number) =>
  clsx(
    `before:absolute before:inset-0 before:pointer-events-none before:w-full ${ROW_SELECTION_BEFORE_Z} before:content-[""] before:border-primary-500 before:border-b before:border-t before:bg-primary-500/10`,
    rowIndex > 0 && 'before:-top-px before:h-[calc(100%+1px)]',
    rowIndex === 0 && 'before:h-full',
  );

/** Те же цвета и границы, что у rowSelectionOverlayClassName, но для отдельной ячейки, нужна в tbody с CSS grid, для <tr> */
export const rowSelectionSectionGridOverlayClassName = (rowIndex: number) =>
  clsx(
    ROW_SELECTION_Z,
    'pointer-events-none box-border w-full border-primary-500 border-b border-t bg-primary-500/10',
    rowIndex > 0 && '-mt-px min-h-[calc(100%+1px)]',
    rowIndex === 0 && 'min-h-full',
  );
