import { Row, RowData, RowPinningPosition, Table } from '@tanstack/react-table';
import { useMemo } from 'react';
import { DEFAULT_TABLE_ROW_HEIGHT_PX, TableConfig } from './config';
import type { ExpandedRowPluginProps } from './plugins/ExpandedTableRow.types';
import { TableCellProps } from './StyledTable';
import TableBodyRow from './TableBodyRow';
import type {
  PinnedRowRenderProps,
  TableBodyRowProps,
  TableBodyRowWrapperProps,
} from './TableBodyRow.types';
import { useTableColumnVirtualization, useTableVirtualizer } from './virtualization';

export interface VirtualTableBodyProps<TRowData extends RowData>
  extends ExpandedRowPluginProps<TRowData> {
  table: Table<TRowData>;
  config: TableConfig;
  slots?: {
    RowWrapper?: React.ComponentType<TableBodyRowWrapperProps<TRowData>>;
    TableBodyRow?: React.ComponentType<TableBodyRowProps<TRowData>>;
    TableCell?: React.ComponentType<TableCellProps>;
  };
  columnVirtualization: ReturnType<typeof useTableColumnVirtualization<TRowData>>;
  tableContainerRef: React.RefObject<HTMLDivElement | null>;
  getIsHighlighted?: (row: Row<TRowData>) => boolean;
  renderPinnedRow?: (props: PinnedRowRenderProps<TRowData>) => React.ReactNode;
}

const VirtualTableBody = <TRowData extends RowData>({
  table,
  config,
  slots,
  tableContainerRef,
  getIsHighlighted,
  columnVirtualization,
  renderExpandedRow,
  getIsRowExpanded,
  accordionHeight,
  renderPinnedRow,
}: VirtualTableBodyProps<TRowData>) => {
  const TableBodyRowComp = slots?.TableBodyRow ?? TableBodyRow;
  const topRows = table.getTopRows();
  const centerRows = table.getCenterRows();
  const bottomRows = table.getBottomRows();
  const hasPinnedRows = topRows.length > 0 || bottomRows.length > 0;
  const rowVirtualizer = useTableVirtualizer(centerRows, tableContainerRef, config);
  const trailingEmptyRowsHeight = Math.max(0, config.trailingEmptySpacePx ?? 0);
  const tbodyHeight = `${rowVirtualizer.getTotalSize() + trailingEmptyRowsHeight}px`;
  const visibleColumnsKey =
    `${columnVirtualization.pinnedLeftColumns.length.toString() 
    }-${ 
    columnVirtualization.unpinnedColumnsCount.toString() 
    }-${ 
    columnVirtualization.pinnedRightColumns.length.toString()}`;

  const visibleLeafColumns = table.getVisibleLeafColumns();

  const sectionBarGridStyle = useMemo(() => {
    if (hasPinnedRows) return undefined;

    if (config.enableVirtualization || !config.enableSectionBarRowSpan) return undefined;

    if (
      !visibleLeafColumns.some(
        (c) => c.columnDef.meta?.isSectionBar || c.columnDef.meta?.spanAllRowsInBody,
      )
    )
      return undefined;

    const gridTemplateColumns = visibleLeafColumns.reduce((acc, c, index) => {
      const columnValue = c.columnDef.meta?.isFluid ? 'minmax(0, 1fr)' : `${c.getSize()}px`;

      return index === 0 ? columnValue : `${acc} ${columnValue}`;
    }, '');

    const rowH = config.rowHeight ?? DEFAULT_TABLE_ROW_HEIGHT_PX;
    /** Нижний хвост задаём дорожкой grid, а не padding bottom - иначе ячейки не доходят до низа */
    const trailingTrack =
      trailingEmptyRowsHeight > 0 ? `${trailingEmptyRowsHeight}px` : 'minmax(0, 1fr)';

    const gridTemplateRows =
      centerRows.length === 0
        ? trailingTrack
        : `repeat(${centerRows.length}, ${rowH}px) ${trailingTrack}`;

    return {
      display: 'grid',
      gridTemplateColumns,
      gridTemplateRows,
    };
  }, [
    hasPinnedRows,
    config.enableVirtualization,
    config.enableSectionBarRowSpan,
    visibleLeafColumns,
    centerRows.length,
    config.rowHeight,
    trailingEmptyRowsHeight,
  ]);

  const renderStaticRows = (
    rows: Row<TRowData>[],
    pinnedPosition: RowPinningPosition = false,
    tbodyStyle?: React.CSSProperties,
  ) => {
    if (rows.length === 0) return null;

    return (
      <tbody style={tbodyStyle} role="rowgroup">
        {rows.map((row, rowIndex) => (
          <TableBodyRowComp<TRowData>
            key={`${row.id}-${visibleColumnsKey}`}
            displayRowIndex={rowIndex}
            isSelected={row.getIsSelected()}
            row={row}
            table={table}
            slots={slots}
            config={config}
            isHighlighted={getIsHighlighted?.(row) ?? false}
            columnVirtualization={columnVirtualization}
            renderExpandedRow={renderExpandedRow}
            getIsRowExpanded={getIsRowExpanded}
            accordionHeight={accordionHeight}
            pinnedPosition={pinnedPosition}
            renderPinnedRow={renderPinnedRow}
            tableContainerRef={tableContainerRef}
          />
        ))}
      </tbody>
    );
  };

  if (!config.enableVirtualization) {
    const trailingInSectionGrid = Boolean(sectionBarGridStyle && trailingEmptyRowsHeight > 0);

    return (
      <>
        {renderStaticRows(topRows, 'top')}
        {renderStaticRows(centerRows, false, {
          ...sectionBarGridStyle,
          paddingBottom: trailingInSectionGrid ? undefined : trailingEmptyRowsHeight || undefined,
        })}
        {renderStaticRows(bottomRows, 'bottom')}
      </>
    );
  }

  const virtualRows = rowVirtualizer.getVirtualItems();

  return (
    <>
      {renderStaticRows(topRows, 'top')}
      <tbody className="grid relative" style={{ height: tbodyHeight }} role="rowgroup">
        {virtualRows.map((virtualRow) => {
          const row = centerRows[virtualRow.index];

          // Guard against out-of-bounds (can happen during rapid data changes)
          if (!row) return null;

          return (
            <TableBodyRowComp
              key={`${row.id}-${visibleColumnsKey}`}
              displayRowIndex={virtualRow.index}
              isSelected={row.getIsSelected()}
              row={row}
              table={table}
              virtualRow={virtualRow}
              rowVirtualizer={rowVirtualizer}
              slots={slots}
              config={config}
              isHighlighted={getIsHighlighted?.(row) ?? false}
              columnVirtualization={columnVirtualization}
              renderExpandedRow={renderExpandedRow}
              getIsRowExpanded={getIsRowExpanded}
              accordionHeight={accordionHeight}
              pinnedPosition={false}
              renderPinnedRow={renderPinnedRow}
              tableContainerRef={tableContainerRef}
            />
          );
        })}
      </tbody>
      {renderStaticRows(bottomRows, 'bottom')}
    </>
  );
};

export default VirtualTableBody as typeof VirtualTableBody;
