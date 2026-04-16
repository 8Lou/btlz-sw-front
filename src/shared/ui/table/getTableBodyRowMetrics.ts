import type { RowData, RowPinningPosition, Table } from '@tanstack/react-table';
import { DEFAULT_TABLE_ROW_HEIGHT_PX, type TableConfig } from './config';

export type Props = {
  centerRowsCount: number;
  rowHeightPx: number;
  applyLastDataRowBorder: boolean;
  shouldDrawSectionBarDataBottomLine: boolean;
};

export function getTableBodyRowMetrics<TRowData extends RowData>({
  table,
  displayRowIndex,
  config,
  pinnedPosition,
  sectionBarGrid,
}: {
  table: Table<TRowData>;
  displayRowIndex: number;
  config?: TableConfig;
  pinnedPosition: RowPinningPosition | false;
  sectionBarGrid: boolean;
}): Props {
  const centerRowsCount = table.getCenterRows().length;
  const rowHeightPx = config?.rowHeight ?? DEFAULT_TABLE_ROW_HEIGHT_PX;
  const isLastCenterRow =
    pinnedPosition === false && centerRowsCount > 0 && displayRowIndex === centerRowsCount - 1;
  const applyLastDataRowBorder = Boolean(config?.lastDataRowBorder && isLastCenterRow);
  const shouldDrawSectionBarDataBottomLine = Boolean(
    config?.lastDataRowBorder && sectionBarGrid && centerRowsCount > 0,
  );

  return {
    centerRowsCount,
    rowHeightPx,
    applyLastDataRowBorder,
    shouldDrawSectionBarDataBottomLine,
  };
}
