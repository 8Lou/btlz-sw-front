import { RowData, Row, Table } from '@tanstack/react-table';
import { Virtualizer } from '@tanstack/react-virtual';
import { TableConfig } from './config';
import { TableCellProps } from './StyledTable';
import TableBodyRow, { TableBodyRowProps, TableBodyRowWrapperProps } from './TableBodyRow';

export interface VirtualTableBodyProps<TRowData extends RowData> {
  table: Table<TRowData>;
  rowVirtualizer: Virtualizer<HTMLDivElement, HTMLTableRowElement>;
  tbodyHeight: string;
  config: TableConfig;
  slots?: {
    RowWrapper?: React.ComponentType<TableBodyRowWrapperProps<TRowData>>;
    TableBodyRow?: React.ComponentType<TableBodyRowProps<TRowData>>;
    TableCell?: React.ComponentType<TableCellProps>;
  };
  getIsHighlighted?: (row: Row<TRowData>) => boolean;
}

const VirtualTableBody = <TRowData extends RowData>({
  table,
  rowVirtualizer,
  tbodyHeight,
  config,
  slots,
  getIsHighlighted,
}: VirtualTableBodyProps<TRowData>) => {
  const TableBodyRowComp = slots?.TableBodyRow ?? TableBodyRow;

  const { rows } = table.getRowModel();

  if (!config.enableVirtualization) {
    return (
      <tbody className="grid relative h-auto">
        {rows.map((row) => (
          <TableBodyRow<TRowData>
            key={row.id}
            isSelected={row.getIsSelected()}
            row={row}
            table={table}
            slots={slots}
            config={config}
            isHighlighted={getIsHighlighted?.(row) ?? false}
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
        return (
          <TableBodyRowComp
            key={row.id}
            isSelected={row.getIsSelected()}
            row={row}
            table={table}
            virtualRow={virtualRow}
            rowVirtualizer={rowVirtualizer}
            slots={slots}
            config={config}
            isHighlighted={getIsHighlighted?.(row) ?? false}
          />
        );
      })}
    </tbody>
  );
};

export default VirtualTableBody as typeof VirtualTableBody;
