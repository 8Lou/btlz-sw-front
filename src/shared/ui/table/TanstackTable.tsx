import { Column, flexRender, Header, Row, RowData, Table } from '@tanstack/react-table';
import clsx from 'clsx';
import React from 'react';
import { TableConfig } from './config';
import {
  getHeaderCellGridStyle,
  getHeaderGridTemplateColumns,
  getHeaderGridTemplateRows,
} from './gridLayout';
import { decorateGridToHeaderGroups } from './gridUtils';
import { getPinningClassesAndStyles } from './pinning';
import SortIcon from './SortIcon';
import { HeaderCell, HeaderCellProps, TableCellProps } from './StyledTable';
import { TableBodyRowProps, TableBodyRowWrapperProps } from './TableBodyRow';
import { useTableColumnVirtualization } from './virtualization';
import VirtualTableBody, { VirtualTableBodyProps } from './VirtualTableBody';
import { InfoTooltip } from '../tooltip';

type TableSlots<TRowData extends RowData> = {
  HeaderCell?: React.ComponentType<HeaderCellProps>;
  VirtualTableBody?: React.ComponentType<VirtualTableBodyProps<TRowData>>;
  TableBodyRow?: React.ComponentType<TableBodyRowProps<TRowData>>;
  TableCell?: React.ComponentType<TableCellProps>;
  RowWrapper?: React.ComponentType<TableBodyRowWrapperProps<TRowData>>;
};

interface TanstackTableProps<TRowData extends RowData> {
  table: Table<TRowData>;
  className?: string;
  config?: TableConfig;
  slots?: TableSlots<TRowData>;
  getIsHighlighted?: (row: Row<TRowData>) => boolean;
}

const HeaderCellContent = <TRowData extends RowData>({
  header,
}: {
  header: Header<TRowData, unknown>;
}) => {
  const canSort = header.column.getCanSort();
  const sortHandler = header.column.getToggleSortingHandler();
  const isSorted = header.column.getIsSorted() || 'none';
  const { tooltipText } = header.column.columnDef.meta || {};
  const headerLabel = flexRender(header.column.columnDef.header, header.getContext());

  const content = (
    <div
      className={clsx(
        canSort && 'cursor-pointer select-none',
        'flex w-full h-full items-center justify-center',
      )}
      onClick={sortHandler}
      role="button"
      tabIndex={0}
      aria-label={`Sort by ${header.column.columnDef.header}`}
    >
      <div className="flex-1 h-full flex items-center justify-center">{headerLabel}</div>
      {canSort && header.column.columnDef.meta?.showSortIcon && (
        <div className="pr-3">
          <SortIcon width={14} height={14} sortState={isSorted} />
        </div>
      )}
    </div>
  );

  return typeof tooltipText === 'string' ? (
    <div className="flex w-full h-full items-center justify-center">
      <InfoTooltip
        text={tooltipText}
        position="bottom"
        delay={1000}
        parentClassName="w-full h-full"
        className="!flex !items-center !justify-center"
        textWrap
      >
        {content}
      </InfoTooltip>
    </div>
  ) : (
    content
  );
};

/**
 * TODO: В этом компоненте нет виртуализации для header, колонки могут быть объединены в группы колонок, что повышает техническую сложность реализации.
 */
export default function TanstackTable<TRowData extends RowData>({
  table,
  className,
  config = {
    enableLeftShadow: true,
    headerHeight: 60,
    enableVirtualization: true,
  },
  slots,
  getIsHighlighted,
}: TanstackTableProps<TRowData>) {
  const HeaderCellComp = slots?.HeaderCell ?? HeaderCell;
  const VirtualTableBodyComp = slots?.VirtualTableBody ?? VirtualTableBody;

  const tableContainerRef = React.useRef<HTMLDivElement>(null);

  const columnVirtualization = useTableColumnVirtualization<TRowData>(
    table,
    tableContainerRef,
    config,
  );

  const headerGroups = table.getHeaderGroups();
  const { getHeaderGridItem } = decorateGridToHeaderGroups(headerGroups);

  const leafHeaderRow = headerGroups.slice(-1)[0];
  const headerGridTemplateColumns = getHeaderGridTemplateColumns(leafHeaderRow.headers);
  const headerGridTemplateRows = getHeaderGridTemplateRows(headerGroups, config.headerGridRows);

  return (
    <div className={clsx('relative flex flex-col overflow-hidden', className)}>
      <div
        ref={tableContainerRef}
        className={clsx(
          'overflow-auto absolute top-0 left-0 right-0 bottom-0 will-change-transform',
          className,
        )}
        role="grid"
      >
        <table className={clsx('grid', config.tableClassName)} role="presentation">
          <thead
            className="grid sticky top-0 z-20"
            style={{
              height: config.headerHeight ?? 80,
              gridTemplateColumns: headerGridTemplateColumns,
              gridTemplateRows: headerGridTemplateRows,
            }}
          >
            {headerGroups.map((headerGroup) => {
              let isFirstUnpinnedSeen = false;

              const renderHeaderCell = (col: Column<TRowData>, extraClassName?: string) => {
                const header = headerGroup.headers.find((h) => h.column.id === col.id);
                if (!header || header.isPlaceholder) return null;

                const gridItem = getHeaderGridItem(header)!;
                const { className: pinningClass, style: pinningStyle } = getPinningClassesAndStyles(
                  header.column,
                );

                const columnMeta = header.column.columnDef.meta;
                const headerClassName = columnMeta?.thClassName;
                const headerInlineStyles =
                  typeof columnMeta?.thStyles === 'function'
                    ? columnMeta.thStyles()
                    : columnMeta?.thStyles;

                return (
                  <HeaderCellComp
                    key={header.id}
                    width={header.getSize()}
                    className={clsx(
                      pinningClass,
                      headerClassName,
                      extraClassName,
                      header.column.columnDef.meta?.tooltipText && 'has-tooltip-indicator',
                    )}
                    style={{
                      ...getHeaderCellGridStyle(gridItem, header),
                      ...pinningStyle,
                      ...headerInlineStyles,
                    }}
                    isSeparator={header.column.columnDef.meta?.isSeparator}
                    role="columnheader"
                  >
                    {!header.isPlaceholder && <HeaderCellContent header={header} />}
                  </HeaderCellComp>
                );
              };

              const lastPinnedLeftId = headerGroup.headers
                .filter((h) => h.column.getIsPinned() === 'left')
                .pop()?.id;

              return (
                <tr key={headerGroup.id} className="contents" role="rowgroup">
                  {headerGroup.headers.map((header) => {
                    if (header.isPlaceholder) return null;

                    const actualIndex = header.index;
                    const isLastPinnedLeft = header.id === lastPinnedLeftId;

                    const isUnpinned = header.column.getIsPinned() !== 'left';
                    const isFirstUnpinned =
                      config.enableLeftShadow && isUnpinned && !isFirstUnpinnedSeen;
                    if (isUnpinned) {
                      isFirstUnpinnedSeen = true;
                    }

                    return renderHeaderCell(
                      header.column,
                      clsx(
                        actualIndex > 0 && 'border-l',
                        isFirstUnpinned && 'first-unpinned-cell-shadow',
                        isLastPinnedLeft && 'pinned-left-edge-shadow',
                      ),
                    );
                  })}
                </tr>
              );
            })}
          </thead>
          <VirtualTableBodyComp
            table={table}
            config={config}
            slots={slots}
            tableContainerRef={tableContainerRef}
            getIsHighlighted={getIsHighlighted}
            columnVirtualization={columnVirtualization}
          />
        </table>
      </div>
    </div>
  );
}
