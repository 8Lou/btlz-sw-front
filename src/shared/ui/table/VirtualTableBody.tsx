import { Row, RowData, Table } from '@tanstack/react-table';
import { TableConfig } from './config';
import { TableCellProps } from './StyledTable';
import TableBodyRow, { TableBodyRowProps, TableBodyRowWrapperProps } from './TableBodyRow';
import { useTableColumnVirtualization, useTableVirtualizer } from './virtualization';

export interface VirtualTableBodyProps<TRowData extends RowData> {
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
}

const VirtualTableBody = <TRowData extends RowData>({
  table,
  config,
  slots,
  tableContainerRef,
  getIsHighlighted,
  columnVirtualization,
}: VirtualTableBodyProps<TRowData>) => {
  const TableBodyRowComp = slots?.TableBodyRow ?? TableBodyRow;

  const rowVirtualizer = useTableVirtualizer(table, tableContainerRef, config);
  const tbodyHeight = `${rowVirtualizer.getTotalSize()}px`;

  const { rows } = table.getRowModel();
  const visibleColumnsKey =
    columnVirtualization.pinnedLeftColumns.length.toString() +
    '-' +
    columnVirtualization.unpinnedColumnsCount.toString() +
    '-' +
    columnVirtualization.pinnedRightColumns.length.toString();

  if (!config.enableVirtualization) {
    return (
      <tbody>
        {rows.map((row) => (
          <TableBodyRowComp<TRowData>
            key={`${row.id}-${visibleColumnsKey}`}
            isSelected={row.getIsSelected()}
            row={row}
            table={table}
            slots={slots}
            config={config}
            isHighlighted={getIsHighlighted?.(row) ?? false}
            columnVirtualization={columnVirtualization}
          />
        ))}
      </tbody>
    );
  }

  const virtualRows = rowVirtualizer.getVirtualItems();

  return (
    <tbody className="grid relative" style={{ height: tbodyHeight }} role="rowgroup">
      {virtualRows.map((virtualRow) => {
        const row = rows[virtualRow.index];
        // Guard against out-of-bounds (can happen during rapid data changes)
        if (!row) return null;

        return (
          <TableBodyRowComp
            key={`${row.id}-${visibleColumnsKey}`}
            isSelected={row.getIsSelected()}
            row={row}
            table={table}
            virtualRow={virtualRow}
            rowVirtualizer={rowVirtualizer}
            slots={slots}
            config={config}
            isHighlighted={getIsHighlighted?.(row) ?? false}
            columnVirtualization={columnVirtualization}
          />
        );
      })}
    </tbody>
  );
};

export default VirtualTableBody as typeof VirtualTableBody;
