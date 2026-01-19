import { RowData, Table } from '@tanstack/react-table';
import { Virtualizer } from '@tanstack/react-virtual';
import { TableConfig } from './config';
import TableBodyRow from './TableBodyRow';

interface VirtualTableBodyProps<TRowData extends RowData> {
  table: Table<TRowData>;
  rowVirtualizer: Virtualizer<HTMLDivElement, HTMLTableRowElement>;
  tbodyHeight: string;
  config: TableConfig;
}

const VirtualTableBody = <TRowData extends RowData>({
  table,
  rowVirtualizer,
  tbodyHeight,
  config,
}: VirtualTableBodyProps<TRowData>) => {
  const { rows } = table.getRowModel();

  if (!config.enableVirtualization) {
    return (
      <tbody className="grid relative" style={{ height: 'auto' }}>
        {rows.map((row) => (
          <div key={row.id}>
            <TableBodyRow<TRowData> isSelected={row.getIsSelected()} row={row} table={table} />
          </div>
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
          />
        );
      })}
    </tbody>
  );
};

export default VirtualTableBody as typeof VirtualTableBody;
