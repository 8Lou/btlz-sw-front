import clsx from 'clsx';
import { flexRender, type Cell, type Row, type Table } from '@tanstack/react-table';
import { SOURCE_LABEL, type EntryPointsRow, type EntrySource } from '../model/entryPointsTypes';
import { isTotalRow } from '../lib/cellRenderers';
import SortableMetricCell from './SortableMetricCell';
import styles from './EntryPointsTable.module.scss';

interface RenderRowOptions {
  leftCell?: React.ReactNode;
  leftRowSpan?: number;
  showLeftCell?: boolean;
  isSortableTotal?: boolean;
}

interface Props {
  table: Table<EntryPointsRow>;
  renderLeftCell?: (row: Row<EntryPointsRow>, index: number) => RenderRowOptions;
  pinnedTopRows?: Row<EntryPointsRow>[];
  renderPinnedLeftCell?: (row: Row<EntryPointsRow>) => RenderRowOptions;
  isSortableTotalRow?: boolean;
}

const SRC_BG: Record<EntrySource, string> = {
  search: styles.srcSearch,
  shelves: styles.srcShelves,
  external: styles.srcExternal,
  other: styles.srcOther,
};

const renderSourceLabel = (row: EntryPointsRow): string => {
  if (isTotalRow(row)) return 'Итог';

  return SOURCE_LABEL[row.source as EntrySource];
};

const renderCell = (
  cell: Cell<EntryPointsRow, unknown>,
  row: EntryPointsRow,
  table: Table<EntryPointsRow>,
  isSortable = false,
) => {
  const meta = cell.column.columnDef.meta;
  const tdClassName =
    typeof meta?.tdClassName === 'function' ? meta.tdClassName(row) : meta?.tdClassName;
  const tdStyles = meta?.tdStyles?.(row, table, cell.row);
  const column = cell.column;

  if (isSortable) {
    const sortDir = column.getIsSorted();
    const sortState = sortDir === 'asc' || sortDir === 'desc' ? sortDir : 'none';
    const handleClick = column.getCanSort() ? column.getToggleSortingHandler() : undefined;

    return (
      <td key={cell.id} className={clsx(tdClassName, styles.sortableMetricCell)} style={tdStyles}>
        <SortableMetricCell sortState={sortState} onClick={handleClick}>
          {flexRender(column.columnDef.cell, cell.getContext())}
        </SortableMetricCell>
      </td>
    );
  }

  return (
    <td key={cell.id} className={clsx(tdClassName)} style={tdStyles}>
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </td>
  );
};

const renderRow = (
  row: Row<EntryPointsRow>,
  table: Table<EntryPointsRow>,
  options: RenderRowOptions,
) => {
  const original = row.original;
  const isTotal = isTotalRow(original);
  const isSortableTotal = isTotal && options.isSortableTotal === true;
  const srcClass = isTotal ? '' : SRC_BG[original.source as EntrySource];
  const showLeftCell = options.showLeftCell ?? options.leftCell !== undefined;

  return (
    <tr
      key={row.id}
      className={clsx(isTotal && styles.totalRow, isSortableTotal && styles.sortableRow)}
    >
      {showLeftCell && (
        <td className={styles.leftBodyCell} rowSpan={options.leftRowSpan}>
          {options.leftCell}
        </td>
      )}
      <td className={clsx(styles.sourceCell, srcClass)}>{renderSourceLabel(original)}</td>
      {row
        .getVisibleCells()
        .map((cell) => renderCell(cell, original, table, isSortableTotal))}
    </tr>
  );
};

const EntryPointsTableBody = ({
  table,
  renderLeftCell,
  pinnedTopRows = [],
  renderPinnedLeftCell,
  isSortableTotalRow = false,
}: Props) => {
  const rows = pinnedTopRows.length > 0 ? table.getCenterRows() : table.getRowModel().rows;
  const pinnedOptions = { isSortableTotal: isSortableTotalRow };

  return (
    <tbody>
      {pinnedTopRows.map((row) =>
        renderRow(row, table, {
          ...(renderPinnedLeftCell?.(row) ?? { showLeftCell: false }),
          ...pinnedOptions,
        }),
      )}
      {rows.map((row, idx) =>
        renderRow(row, table, renderLeftCell?.(row, idx) ?? { showLeftCell: false }),
      )}
    </tbody>
  );
};

export default EntryPointsTableBody;
