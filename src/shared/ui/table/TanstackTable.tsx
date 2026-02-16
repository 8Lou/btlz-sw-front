import { flexRender, Row, RowData, Table } from '@tanstack/react-table';
import clsx from 'clsx';
import React from 'react';
import { TableConfig } from './config';
import { getPinningClassesAndStyles } from './pinning';
import SortIcon from './SortIcon';
import { HeaderCell, HeaderCellProps, TableCellProps } from './StyledTable';
import { TableBodyRowProps, TableBodyRowWrapperProps } from './TableBodyRow';
import { useTableVirtualizer } from './virtualization';
import VirtualTableBody, { VirtualTableBodyProps } from './VirtualTableBody';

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

export default function TanstackTable<TRowData extends RowData>({
  table,
  className,
  config = {
    enableLeftShadow: true,
    headerHeight: 60,
  },
  slots,
  getIsHighlighted,
}: TanstackTableProps<TRowData>) {
  const HeaderCellComp = slots?.HeaderCell ?? HeaderCell;
  const VirtualTableBodyComp = slots?.VirtualTableBody ?? VirtualTableBody;

  const tableContainerRef = React.useRef<HTMLDivElement>(null);
  const rowVirtualizer = useTableVirtualizer(table, tableContainerRef, config);

  const headerGroups = table.getHeaderGroups();
  const leafHeaderRow = headerGroups.slice(-1)[0];
  const headerGridColumns = leafHeaderRow.headers.map((h) => `${h.getSize()}px`).join(' ');

  const headerGridRows = config.headerGridRows || `repeat(${headerGroups.length + 1}, auto)`;

  const tbodyHeight = `${rowVirtualizer.getTotalSize()}px`;

  const getLeafStartAndSpan = (header: (typeof leafHeaderRow)['headers'][0]) => {
    const leafHeaders = header.getLeafHeaders();
    if (leafHeaders.length === 0) return { start: header.index, span: 1 };
    const firstLeafId = leafHeaders[0].id;
    const start = leafHeaderRow.headers.findIndex((h) => h.id === firstLeafId);
    return { start: start >= 0 ? start : header.index, span: leafHeaders.length };
  };

  return (
    <div className={clsx('relative flex flex-col overflow-hidden', className)}>
      <div
        ref={tableContainerRef}
        className="overflow-auto absolute top-0 left-0 right-0 bottom-0 contain-[paint] will-change-transform"
        role="grid"
      >
        <table className={clsx('grid', config.tableClassName)} role="presentation">
          <thead
            className="grid sticky top-0 z-5"
            style={{
              height: config.headerHeight ?? 80,
              gridTemplateColumns: headerGridColumns,
              gridTemplateRows: headerGridRows,
            }}
          >
            {headerGroups.map((headerGroup) => {
              let isFirstUnpinnedSeen = false;
              return (
                <tr key={headerGroup.id} className="contents" role="rowgroup">
                  {headerGroup.headers.map((header, headerIndex) => {
                    if (header.isPlaceholder) return null;
                    const isUnpinned = header.column.getIsPinned() !== 'left';
                    const isFirstUnpinned =
                      config.enableLeftShadow && isUnpinned && !isFirstUnpinnedSeen;
                    if (isUnpinned) {
                      isFirstUnpinnedSeen = true;
                    }
                    const { start: leafStart, span: leafSpan } = getLeafStartAndSpan(header);
                    const { className: pinningClass, style: pinningStyle } =
                      getPinningClassesAndStyles(header.column);

                    return (
                      <HeaderCellComp
                        key={header.id}
                        width={header.getSize()}
                        className={clsx(
                          header.column.columnDef.meta?.thClassName,
                          pinningClass,
                          headerIndex > 0 && 'border-l',
                          isFirstUnpinned && 'first-unpinned-cell-shadow',
                        )}
                        style={{
                          ...pinningStyle,
                          gridColumn: leafStart + 1,
                          gridColumnEnd: leafStart + leafSpan + 1,
                          gridRowStart: header.column.depth + 1,
                          gridRowEnd: header.depth + 1,
                          ...header.column.columnDef.meta?.thStyles?.(),
                        }}
                        isSeparator={header.column.columnDef.meta?.isSeparator}
                        role="columnheader"
                      >
                        {header.isPlaceholder ? null : (
                          <div
                            className={clsx(
                              header.column.getCanSort() && 'cursor-pointer select-none',
                              'flex w-full h-full items-center justify-center',
                            )}
                            onClick={header.column.getToggleSortingHandler()}
                            role="button"
                            tabIndex={0}
                            aria-label={`Sort by ${header.column.columnDef.header}`}
                          >
                            <div
                              className="flex-1"
                              title={String(
                                flexRender(header.column.columnDef.header, header.getContext()),
                              )}
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                            </div>
                            {header.column.getCanSort() && (
                              <SortIcon
                                width={14}
                                height={14}
                                sortState={header.column.getIsSorted() || 'none'}
                              />
                            )}
                          </div>
                        )}
                      </HeaderCellComp>
                    );
                  })}
                </tr>
              );
            })}
          </thead>
          <VirtualTableBodyComp
            table={table}
            rowVirtualizer={rowVirtualizer}
            tbodyHeight={tbodyHeight}
            config={config}
            slots={slots}
            getIsHighlighted={getIsHighlighted}
          />
        </table>
      </div>
    </div>
  );
}
