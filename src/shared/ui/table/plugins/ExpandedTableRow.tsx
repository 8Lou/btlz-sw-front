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
    (div: HTMLDivElement | null) => {
      const container = tableContainerRef.current;

      if (!container || !div) return;

      const updateWidth = () => {
        div.style.width = `${container.clientWidth}px`;
      };

      updateWidth();
      const resizeObserver = new ResizeObserver(updateWidth);

      resizeObserver.observe(container);

      return () => {
        resizeObserver.disconnect();
      };
    },
    [tableContainerRef],
  );

  return (
    <td className="absolute bottom-0 left-0 w-full" style={{ height: accordionHeight }}>
      <div ref={refCallback} className="sticky left-0 h-full z-20000">
        <div className="w-full h-full overflow-x-auto">{renderExpandedRow(row)}</div>
      </div>
    </td>
  );
};
