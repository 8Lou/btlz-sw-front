import { RowData, Row, Table } from '@tanstack/react-table';
import { Virtualizer } from '@tanstack/react-virtual';
import { TableConfig } from './config';
import TableBodyRow from './TableBodyRow';

interface VirtualTableBodyProps<TRowData extends RowData> {
  table: Table<TRowData>;
  rowVirtualizer: Virtualizer<HTMLDivElement, HTMLTableRowElement>;
  tbodyHeight: string;
  config: TableConfig;
  getIsHighlighted?: (row: Row<TRowData>) => boolean;
}

const VirtualTableBody = <TRowData extends RowData>({
  table,
  rowVirtualizer,
  tbodyHeight,
  config,
  getIsHighlighted,
}: VirtualTableBodyProps<TRowData>) => {
  const { rows } = table.getRowModel();

  if (!config.enableVirtualization) {
    return (
      <tbody className="grid relative" style={{ height: 'auto' }}>
        {rows.map((row) => (
          <TableBodyRow<TRowData>
            key={row.id}
            isSelected={row.getIsSelected()}
            row={row}
            table={table}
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
          <TableBodyRow
            key={row.id}
            isSelected={row.getIsSelected()}
            row={row}
            table={table}
            virtualRow={virtualRow}
            rowVirtualizer={rowVirtualizer}
            config={config}
            isHighlighted={getIsHighlighted?.(row) ?? false}
          />
        );
      })}
    </tbody>
  );
};

export default VirtualTableBody as typeof VirtualTableBody;
