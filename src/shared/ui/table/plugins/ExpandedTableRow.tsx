import { Row, RowData } from '@tanstack/react-table';
import { ReactNode, RefObject, useCallback } from 'react';

interface Props<TRowData extends RowData> {
  row: Row<TRowData>;
  tableContainerRef: RefObject<HTMLDivElement | null>;
  accordionHeight: number;
  renderExpandedRow: (row: Row<TRowData>) => ReactNode;
}

export const ExpandedTableRow = <TRowData extends RowData>({
  row,
  tableContainerRef,
  accordionHeight,
  renderExpandedRow,
}: Props<TRowData>) => {
  const refCallback = useCallback(
    (td: HTMLTableCellElement) => {
      const container = tableContainerRef.current;
      if (!container) return;

      const sync = () => {
        td.style.width = `${container.clientWidth}px`;
        td.style.transform = `translateX(${container.scrollLeft}px)`;
      };

      sync();
      container.addEventListener('scroll', sync, { passive: true });
      const resizeObserver = new ResizeObserver(sync);
      resizeObserver.observe(container);

      return () => {
        container.removeEventListener('scroll', sync);
        resizeObserver.disconnect();
      };
    },
    [tableContainerRef],
  );

  return (
    <td
      ref={refCallback}
      className="absolute bottom-0 left-0 overflow-hidden"
      style={{ height: accordionHeight }}
    >
      <div className="w-full h-full overflow-x-auto">{renderExpandedRow(row)}</div>
    </td>
  );
};
