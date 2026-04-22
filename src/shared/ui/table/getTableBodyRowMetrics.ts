import type { RowData, RowPinningPosition, Table } from '@tanstack/react-table';
import type { TableConfig } from './config';

export function getTableBodyRowMetrics<TRowData extends RowData>({
  table,
  displayRowIndex,
  config,
  pinnedPosition,
}: {
  table: Table<TRowData>;
  displayRowIndex: number;
  config?: TableConfig;
  pinnedPosition: RowPinningPosition | false;
}): { applyLastDataRowBorder: boolean } {
  const centerRowsCount = table.getCenterRows().length;
  const isLastCenterRow =
    pinnedPosition === false && centerRowsCount > 0 && displayRowIndex === centerRowsCount - 1;
  const applyLastDataRowBorder = Boolean(
    config?.lastDataRowBorder && isLastCenterRow && !config?.hasMoreRowsBelow,
  );

  return { applyLastDataRowBorder };
}
