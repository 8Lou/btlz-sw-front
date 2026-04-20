import { Cell, flexRender, Row, RowData, RowPinningPosition, Table } from '@tanstack/react-table';
import { VirtualItem, Virtualizer } from '@tanstack/react-virtual';
import clsx from 'clsx';
import { CSSProperties, JSX, memo, useMemo, useRef } from 'react';
import { TableConfig } from './config';
import { getTableBodyRowMetrics } from './getTableBodyRowMetrics';
import { getPinningClassesAndStyles } from './pinning';
import { ExpandedTableRow } from './plugins/ExpandedTableRow';
import type { ExpandedRowPluginProps } from './plugins/ExpandedTableRow.types';
import { TableCell, TableCellProps } from './StyledTable';
import { useTableColumnVirtualization } from './virtualization';

export interface TableBodyRowProps<TRowData extends RowData>
  extends ExpandedRowPluginProps<TRowData> {
  row: Row<TRowData>;
  displayRowIndex: number;
  table: Table<TRowData>;
  virtualRow?: VirtualItem;
  rowVirtualizer?: Virtualizer<HTMLDivElement, Element>;
  isSelected: boolean;
  columnVirtualization: ReturnType<typeof useTableColumnVirtualization<TRowData>>;
  slots?: {
    TableCell?: React.ComponentType<TableCellProps>;
    RowWrapper?: React.ComponentType<TableBodyRowWrapperProps<TRowData>>;
  };
  isHighlighted?: boolean;
  config?: TableConfig;
  pinnedPosition?: RowPinningPosition;
  renderPinnedRow?: (props: PinnedRowRenderProps<TRowData>) => React.ReactNode;
  tableContainerRef: React.RefObject<HTMLDivElement | null>;
}

export interface TableBodyRowWrapperProps<TRowData extends RowData> {
  row: Row<TRowData>;
  isSelected?: boolean;
  virtualRow?: VirtualItem;
  rowVirtualizer?: Virtualizer<HTMLDivElement, Element>;
  children: React.ReactNode;
  rowProps: React.HTMLProps<HTMLTableRowElement> & { 'data-index': number };
}

type MemoCellProps<TRowData extends RowData> = {
  row: Row<TRowData>;
  index: number;
  width?: number;
  rowHeight?: number;
  isSeparator?: boolean;
  isEditable?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  TableCellComponent: React.ComponentType<TableCellProps>;
};

type GenericMemoCell = <TRowData extends RowData>(props: MemoCellProps<TRowData>) => JSX.Element;

export type TableCellDescriptor<TRowData extends RowData> = {
  cell: Cell<TRowData, unknown>;
  row: Row<TRowData>;
  index: number;
  key: string;
  width?: number;
  isSeparator?: boolean;
  isEditable?: boolean;
  className?: string;
  style?: CSSProperties;
  child?: React.ReactNode;
};

export interface PinnedRowRenderProps<TRowData extends RowData> {
  row: Row<TRowData>;
  table: Table<TRowData>;
  pinnedPosition: 'top' | 'bottom';
  TableCellComponent: React.ComponentType<TableCellProps>;
  pinnedLeftCells: TableCellDescriptor<TRowData>[];
  unpinnedCells: TableCellDescriptor<TRowData>[];
  pinnedRightCells: TableCellDescriptor<TRowData>[];
  virtualColumnPadding: ReturnType<
    typeof useTableColumnVirtualization<TRowData>
  >['virtualColumnPadding'];
  renderCells: (descriptors: TableCellDescriptor<TRowData>[]) => React.ReactNode;
  renderDefaultCells: () => React.ReactNode;
}

const DefaultRowWrapper = <TRowData extends RowData>({
  children,
  rowProps,
}: TableBodyRowWrapperProps<TRowData>) => <tr {...rowProps}>{children}</tr>;

const shallowStyleEqual = (a?: CSSProperties, b?: CSSProperties) => {
  if (a === b) return true;
  if (!a || !b) return false;
  const aKeys = Object.keys(a) as (keyof CSSProperties)[];
  const bKeys = Object.keys(b) as (keyof CSSProperties)[];
  if (aKeys.length !== bKeys.length) return false;
  for (const k of aKeys) {
    if (a[k] !== b[k]) return false;
  }
  return true;
};

const MemoCell = memo(
  function MemoCell<TRowData extends RowData>({
    row,
    index,
    width,
    rowHeight,
    isSeparator,
    isEditable,
    className,
    style,
    children,
    TableCellComponent,
  }: MemoCellProps<TRowData>) {
    return (
      <TableCellComponent
        width={width}
        rowHeight={rowHeight}
        isSeparator={isSeparator}
        isEditable={isEditable}
        className={className}
        style={style}
        rowIndex={row.index}
        colIndex={index}
      >
        {children}
      </TableCellComponent>
    );
  },
  (prev, next) => {
    return (
      prev.row === next.row &&
      prev.index === next.index &&
      prev.width === next.width &&
      prev.rowHeight === next.rowHeight &&
      prev.isSeparator === next.isSeparator &&
      prev.isEditable === next.isEditable &&
      prev.className === next.className &&
      shallowStyleEqual(prev.style, next.style) &&
      prev.children === next.children &&
      prev.TableCellComponent === next.TableCellComponent
    );
  },
) as GenericMemoCell;

const TableBodyRowInner = <TRowData extends RowData>({
  row,
  displayRowIndex,
  table,
  virtualRow,
  rowVirtualizer,
  isSelected,
  isHighlighted = false,
  slots,
  columnVirtualization,
  config,
  renderExpandedRow,
  getIsRowExpanded,
  accordionHeight = 328,
  pinnedPosition = false,
  renderPinnedRow,
  tableContainerRef,
}: TableBodyRowProps<TRowData>) => {
  const TableCellComp = slots?.TableCell ?? TableCell;
  const RowWrapperComp = slots?.RowWrapper ?? DefaultRowWrapper;

  const { virtualColumns, virtualColumnPadding } = columnVirtualization;

  const sectionBarGrid = config?.enableSectionBarRowSpan === true && !virtualRow;

  const {
    centerRowsCount,
    rowHeightPx,
    applyLastDataRowBorder,
    shouldDrawSectionBarDataBottomLine,
  } = getTableBodyRowMetrics({
    table,
    displayRowIndex,
    config,
    pinnedPosition,
    sectionBarGrid,
  });

  const { pinnedLeftCells, unpinnedCells, pinnedRightCells } = useMemo(() => {
    const allVisibleCells = row.getVisibleCells().map((cell, index) => ({ cell, index }));
    const leafColumns = sectionBarGrid ? table.getVisibleLeafColumns() : [];

    const pinnedLeftCellsRaw = allVisibleCells.filter(
      ({ cell }) => cell.column.getIsPinned() === 'left',
    );
    const pinnedRightCellsRaw = allVisibleCells.filter(
      ({ cell }) => cell.column.getIsPinned() === 'right',
    );
    const unpinnedCellsRaw = allVisibleCells.filter(({ cell }) => !cell.column.getIsPinned());

    const virtualUnpinnedCells = virtualColumns
      ? virtualColumns.map((v) => unpinnedCellsRaw[v.index]).filter(Boolean)
      : unpinnedCellsRaw;

    const buildDescriptors = (
      cells: typeof allVisibleCells,
      isFirstUnpinnedSeen: { value: boolean },
      extraClassForLast?: string,
    ): TableCellDescriptor<TRowData>[] => {
      const res: TableCellDescriptor<TRowData>[] = [];
      cells.forEach(({ cell, index }, cellIndexInList) => {
        const isSectionBar = !!cell.column.columnDef.meta?.isSectionBar;
        const spansAllRows = isSectionBar || !!cell.column.columnDef.meta?.spanAllRowsInBody;

        if (sectionBarGrid && spansAllRows && row.index > 0) return;

        const tdClassName = cell.column.columnDef.meta?.tdClassName;
        const tdStyles = cell.column.columnDef.meta?.tdStyles;
        const isEditable = !!cell.column.columnDef.meta?.isEditable;

        const cellClassName =
          typeof tdClassName === 'string'
            ? tdClassName
            : (tdClassName?.(cell.row.original) ?? undefined);

        const { className: pinningClass, style: pinningStyle } = getPinningClassesAndStyles(
          cell.column,
        );

        const isUnpinned = cell.column.getIsPinned() !== 'left';
        const isFirstUnpinned =
          config?.enableLeftShadow && isUnpinned && !isFirstUnpinnedSeen.value;
        if (isUnpinned) {
          isFirstUnpinnedSeen.value = true;
        }

        const gridPlacement: CSSProperties | undefined = sectionBarGrid
          ? {
              gridColumn: leafColumns.findIndex((c) => c.id === cell.column.id) + 1,
              ...(spansAllRows ? { gridRow: '1 / -1' } : { gridRow: displayRowIndex + 1 }),
            }
          : undefined;

        const mergedStyle: CSSProperties = {
          ...(tdStyles ? tdStyles(cell.row.original, table, cell.row) : undefined),
          ...pinningStyle,
          ...gridPlacement,
        };

        if (applyLastDataRowBorder && !isSectionBar) {
          mergedStyle.borderBottom = '1px solid var(--color-gray-500)';
        }

        const isLastPinnedLeft = extraClassForLast && cellIndexInList === cells.length - 1;

        const currentIsSeparator = !!cell.column.columnDef.meta?.isSeparator;
        const prevCell = cellIndexInList > 0 ? cells[cellIndexInList - 1] : null;
        const prevIsSeparator = !!prevCell?.cell.column.columnDef.meta?.isSeparator;

        const classNames = clsx(
          'flex',
          cellClassName,
          pinningClass,
          index > 0 &&
            !currentIsSeparator &&
            !prevIsSeparator &&
            !cell.column.columnDef.meta?.isBlockGap &&
            'border-l',
          isFirstUnpinned && 'first-unpinned-cell-shadow',
          isLastPinnedLeft && extraClassForLast,
        );

        const child = flexRender(cell.column.columnDef.cell, cell.getContext());
        const isFluid = !!cell.column.columnDef.meta?.isFluid;

        if (isFluid) {
          mergedStyle.flex = '1 1 0%';
          mergedStyle.minWidth = 0;
          mergedStyle.width = undefined;
        }

        res.push({
          cell,
          row: cell.row,
          index,
          key: cell.id,
          width: isFluid ? undefined : cell.column.getSize(),
          isSeparator: currentIsSeparator,
          isEditable,
          className: classNames,
          style: mergedStyle,
          child,
        });
      });
      return res;
    };

    const isFirstUnpinnedSeen = { value: false };

    return {
      pinnedLeftCells: buildDescriptors(
        pinnedLeftCellsRaw,
        isFirstUnpinnedSeen,
        'pinned-left-edge-shadow',
      ),
      unpinnedCells: buildDescriptors(virtualUnpinnedCells, isFirstUnpinnedSeen),
      pinnedRightCells: buildDescriptors(pinnedRightCellsRaw, isFirstUnpinnedSeen),
    };
  }, [
    row,
    table,
    virtualColumns,
    config?.enableLeftShadow,
    sectionBarGrid,
    config?.lastDataRowBorder,
    applyLastDataRowBorder,
    shouldDrawSectionBarDataBottomLine,
    centerRowsCount,
    rowHeightPx,
    displayRowIndex,
  ]);

  const rowHeight = config?.rowHeight;

  const renderCells = (descriptors: TableCellDescriptor<TRowData>[]) =>
    descriptors.map((c) => (
      <MemoCell<TRowData>
        key={c.key}
        row={c.row}
        index={c.index}
        width={c.width}
        rowHeight={rowHeight}
        isSeparator={c.isSeparator}
        isEditable={c.isEditable}
        className={c.className}
        style={c.style}
        TableCellComponent={TableCellComp}
      >
        {c.child}
      </MemoCell>
    ));

  const isExpanded = getIsRowExpanded?.(row) ?? false;

  const renderDefaultCells = () => (
    <>
      {renderCells(pinnedLeftCells)}
      {!!virtualColumnPadding.left && (
        <td
          style={{
            display: 'flex',
            minWidth: virtualColumnPadding.left,
            width: virtualColumnPadding.left,
          }}
        />
      )}
      {renderCells(unpinnedCells)}
      {!!virtualColumnPadding.right && (
        <td
          style={{
            display: 'flex',
            minWidth: virtualColumnPadding.right,
            width: virtualColumnPadding.right,
          }}
        />
      )}
      {renderCells(pinnedRightCells)}
    </>
  );

  const rowClasses = clsx(
    sectionBarGrid ? 'contents' : 'flex w-full',
    virtualRow && 'absolute',
    isSelected && 'selected-row',
    isHighlighted && 'highlighted-row',
  );

  const rowStyle: CSSProperties = virtualRow
    ? {
        position: 'absolute',
        top: 0,
        transform: `translateY(${virtualRow.start}px)`,
        width: '100%',
        paddingBottom: isExpanded ? accordionHeight : undefined,
      }
    : {
        position: isExpanded ? 'relative' : undefined,
        paddingBottom: isExpanded ? accordionHeight : undefined,
      };

  const measuredHeights = useRef(new WeakMap<Element, number>());

  const refCallback = rowVirtualizer
    ? (node: HTMLTableRowElement | null) => {
        if (!node) return; // guard null (unmount)
        try {
          const h = Math.round(node.getBoundingClientRect().height);
          const prev = measuredHeights.current.get(node);
          if (prev === h) return;
          measuredHeights.current.set(node, h);
        } catch {
          // ignore measurement errors in jsdom / SSR
        }
        rowVirtualizer.measureElement(node);
      }
    : undefined;

  const pinnedRowContent =
    pinnedPosition && renderPinnedRow
      ? renderPinnedRow({
          row,
          table,
          pinnedPosition,
          TableCellComponent: TableCellComp,
          pinnedLeftCells,
          unpinnedCells,
          pinnedRightCells,
          virtualColumnPadding,
          renderCells,
          renderDefaultCells,
        })
      : null;

  return (
    <RowWrapperComp
      row={row}
      isSelected={isSelected}
      virtualRow={virtualRow}
      rowVirtualizer={rowVirtualizer}
      rowProps={{
        ref: refCallback,
        className: rowClasses,
        style: rowStyle,
        role: 'row',
        'aria-selected': isSelected,
        'aria-rowindex': displayRowIndex + 1,
        'data-index': virtualRow?.index ?? displayRowIndex,
      }}
    >
      {pinnedRowContent ?? renderDefaultCells()}
      {isExpanded && renderExpandedRow && (
        <ExpandedTableRow
          row={row}
          tableContainerRef={tableContainerRef}
          accordionHeight={accordionHeight}
          renderExpandedRow={renderExpandedRow}
        />
      )}
    </RowWrapperComp>
  );
};

const TableBodyRow = memo(TableBodyRowInner, (prev, next) => {
  const prevV = prev.virtualRow;
  const nextV = next.virtualRow;
  const prevStart = prevV ? prevV.start : null;
  const nextStart = nextV ? nextV.start : null;

  const prevColumnV = prev.columnVirtualization.virtualColumnPadding.left;
  const nextColumnV = next.columnVirtualization.virtualColumnPadding.left;

  const prevColCount =
    prev.columnVirtualization.pinnedLeftColumns.length +
    (prev.columnVirtualization.unpinnedColumnsCount ?? 0) +
    prev.columnVirtualization.pinnedRightColumns.length;
  const nextColCount =
    next.columnVirtualization.pinnedLeftColumns.length +
    (next.columnVirtualization.unpinnedColumnsCount ?? 0) +
    next.columnVirtualization.pinnedRightColumns.length;

  const sameVirtual = prevStart === nextStart && prevV?.index === nextV?.index;
  const sameColumnVirtual = prevColumnV === nextColumnV;
  const sameColumnCount = prevColCount === nextColCount;
  const sameSelected = prev.isSelected === next.isSelected;
  const sameHighlighted = prev.isHighlighted === next.isHighlighted;
  const sameRow = prev.row.id === next.row.id;
  const sameData = prev.row.original === next.row.original;
  const samePinnedPosition = prev.pinnedPosition === next.pinnedPosition;
  const isPinnedRow = Boolean(prev.pinnedPosition || next.pinnedPosition);
  const samePinnedRenderer = !isPinnedRow || prev.renderPinnedRow === next.renderPinnedRow;
  const sameExpanded =
    (prev.getIsRowExpanded?.(prev.row) ?? false) === (next.getIsRowExpanded?.(next.row) ?? false);
  const sameDisplayRowIndex = prev.displayRowIndex === next.displayRowIndex;

  return (
    sameVirtual &&
    sameColumnVirtual &&
    sameColumnCount &&
    sameSelected &&
    sameHighlighted &&
    sameRow &&
    sameData &&
    sameDisplayRowIndex &&
    samePinnedPosition &&
    samePinnedRenderer &&
    sameExpanded
  );
}) as typeof TableBodyRowInner;

export default TableBodyRow;
