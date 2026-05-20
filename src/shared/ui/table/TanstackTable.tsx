import {
  Column,
  flexRender,
  Header,
  HeaderGroup,
  Row,
  RowData,
  Table,
} from '@tanstack/react-table';
import clsx from 'clsx';
import React from 'react';
import Spinner from '@/shared/ui/spinner/Spinner';
import { InfoTooltip } from '../tooltip';
import { TableConfig } from './config';
import TableLoadingOverlay from './TableLoadingOverlay';
import {
  getConfiguredHeaderRowCount,
  getHeaderCellGridStyle,
  getHeaderGridTemplateColumns,
  getHeaderGridTemplateRows,
} from './gridLayout';
import { decorateGridToHeaderGroups } from './gridUtils';
import { getPinningClassesAndStyles } from './pinning';
import type { ExpandedRowPluginProps } from './plugins/ExpandedTableRow.types';
import SortIcon from './SortIcon';
import { HeaderCell, HeaderCellProps, TableCellProps } from './StyledTable';
import type {
  PinnedRowRenderProps,
  TableBodyRowProps,
  TableBodyRowWrapperProps,
} from './TableBodyRow.types';
import { useTableColumnVirtualization } from './virtualization';
import VirtualTableBody, { VirtualTableBodyProps } from './VirtualTableBody';

type TableSlots<TRowData extends RowData> = {
  HeaderCell?: React.ComponentType<HeaderCellProps>;
  VirtualTableBody?: React.ComponentType<VirtualTableBodyProps<TRowData>>;
  TableBodyRow?: React.ComponentType<TableBodyRowProps<TRowData>>;
  TableCell?: React.ComponentType<TableCellProps>;
  RowWrapper?: React.ComponentType<TableBodyRowWrapperProps<TRowData>>;
};

interface Props<TRowData extends RowData> extends ExpandedRowPluginProps<TRowData> {
  table: Table<TRowData>;
  className?: string;
  config?: TableConfig;
  isLoading?: boolean;
  isSubLoading?: boolean;
  slots?: TableSlots<TRowData>;
  getIsHighlighted?: (row: Row<TRowData>) => boolean;
  renderPinnedRow?: (props: PinnedRowRenderProps<TRowData>) => React.ReactNode;
}

const HeaderCellContent = <TRowData extends RowData>({
  header,
}: {
  header: Header<TRowData, unknown>;
}) => {
  const canSort = header.column.getCanSort();
  const sortHandler = header.column.getToggleSortingHandler();
  const rawSort = header.column.getIsSorted();
  const sortState = rawSort === 'asc' || rawSort === 'desc' ? rawSort : 'none';
  const showSortIcon = !!(canSort && header.column.columnDef.meta?.showSortIcon);
  const headerCellStretch = !!header.column.columnDef.meta?.headerCellStretch;
  const { tooltipText, tooltipTextInteractable } = header.column.columnDef.meta || {};
  const headerLabel = flexRender(header.column.columnDef.header, header.getContext());

  const content = (
    <div
      className={clsx('flex h-full min-h-0 w-full', canSort && 'cursor-pointer select-none', {
        'items-center': showSortIcon,
        'items-stretch': !showSortIcon && headerCellStretch,
        'items-center justify-center': !showSortIcon && !headerCellStretch,
      })}
      onClick={showSortIcon ? sortHandler : undefined}
      role="button"
      tabIndex={0}
      aria-label={`Sort by ${typeof header.column.columnDef.header === 'string' ? header.column.columnDef.header : header.column.id}`}
    >
      {showSortIcon ? (
        <>
          <div className="min-h-0 min-w-0 flex-1" aria-hidden />
          <div className="flex min-h-0 min-w-0 shrink items-center justify-center whitespace-pre-line px-1 text-center">
            {headerLabel}
          </div>
          <div className="flex flex-1 items-center justify-end pr-0.5">
            <SortIcon width={14} height={14} sortState={sortState} />
          </div>
        </>
      ) : (
        <div
          className={clsx(
            'flex min-h-0 w-full flex-1 whitespace-pre-line text-center',
            headerCellStretch
              ? 'h-full min-h-0 flex-col items-stretch'
              : 'h-full items-center justify-center',
          )}
        >
          {headerLabel}
        </div>
      )}
    </div>
  );

  return tooltipText && typeof tooltipText !== 'boolean' ? (
    <div className="flex w-full h-full items-center justify-center">
      <InfoTooltip
        text={tooltipText}
        position="bottom"
        delay={1000}
        parentClassName="w-full h-full"
        className="flex! items-center! justify-center!"
        textWrap
        clickable={tooltipTextInteractable}
        stayVisibleOnClick={tooltipTextInteractable}
      >
        {content}
      </InfoTooltip>
    </div>
  ) : (
    content
  );
};

function findLastGroupRowIndex<TRowData extends RowData>(
  headerGroups: HeaderGroup<TRowData>[],
): number {
  if (headerGroups.length <= 1) return -1;

  let lastGroupIdx = -1;

  for (let i = 0; i < headerGroups.length; i++) {
    const group = headerGroups[i];
    const hasGroupHeader = group.headers.some((h) => h.subHeaders.length > 0);

    if (hasGroupHeader) {
      lastGroupIdx = i;
    }
  }

  return lastGroupIdx;
}

/**
 * TODO: В этом компоненте нет виртуализации для header, колонки могут быть объединены в группы колонок, что повышает техническую сложность реализации.
 */
const TanstackTable = <TRowData extends RowData>({
  table,
  className,
  config = {
    enableLeftShadow: true,
    headerHeight: 60,
    enableVirtualization: true,
  },
  isLoading = false,
  isSubLoading = false,
  slots,
  getIsHighlighted,
  renderExpandedRow,
  getIsRowExpanded,
  accordionHeight,
  renderPinnedRow,
}: Props<TRowData>) => {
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
  const baseHeaderGridRows = getHeaderGridTemplateRows(headerGroups, config.headerGridRows);
  const headerGridTemplateRows = config.prependHeader
    ? `auto ${baseHeaderGridRows}`
    : baseHeaderGridRows;

  const prependRowOffset = config.prependHeader ? 1 : 0;

  const lastRowIndex = headerGroups.length - 1;
  const configuredHeaderRowCount = getConfiguredHeaderRowCount(
    headerGroups,
    config.headerGridRows,
  );
  const lastHeaderGridLine = configuredHeaderRowCount + 1;

  const lastGroupRowIndex = config.enableHeaderGroupSeparator
    ? findLastGroupRowIndex(headerGroups)
    : -1;

  return (
    <div className={clsx('relative flex flex-col overflow-hidden', className)}>
      <div
        ref={tableContainerRef}
        className={clsx('overflow-auto absolute top-0 left-0 right-0 bottom-0', className)}
        role="grid"
      >
        <table
          className={clsx(
            'grid min-w-full',
            config.tableClassName,
            config.enableSectionBarRowSpan && 'min-h-full grid-rows-[auto_1fr]',
          )}
          role="presentation"
        >
          <thead
            className="grid sticky top-0 z-20 bg-white"
            style={{
              ...(config.prependHeader ? {} : { height: config.headerHeight ?? 80 }),
              gridTemplateColumns: headerGridTemplateColumns,
              gridTemplateRows: headerGridTemplateRows,
            }}
          >
            {config.prependHeader != null ? (
              <tr key="__prepend_header_row__" className="contents" role="row">
                {(() => {
                  const firstLeaf = leafHeaderRow.headers[0];
                  const { className: prependPinClass, style: prependPinStyle } = firstLeaf
                    ? getPinningClassesAndStyles(firstLeaf.column)
                    : { className: '', style: {} };

                  return (
                    <>
                      <HeaderCellComp
                        key="__prepend_pinned__"
                        width={firstLeaf?.getSize()}
                        className={clsx(
                          prependPinClass,
                          '!p-0 !h-auto !min-h-14 !cursor-default border-b border-b-gray-600 !bg-white',
                          '!shadow-none overflow-visible',
                          'items-center justify-center',
                          'pinned-left-edge-shadow',
                        )}
                        style={{
                          gridColumn: '1 / 2',
                          gridRowStart: 1,
                          gridRowEnd: 2,
                          ...prependPinStyle,
                        }}
                        role="presentation"
                      />
                      <HeaderCellComp
                        key="__prepend_toolbar__"
                        data-prepend-toolbar-cell
                        className={clsx(
                          '!p-0 !h-auto !min-h-14 !cursor-default !bg-white',
                          '!shadow-none',
                          'items-stretch justify-stretch',
                          config.enableLeftShadow && 'first-unpinned-cell-shadow',
                        )}
                        style={{
                          gridColumn: `2 / ${leafHeaderRow.headers.length + 1}`,
                          gridRowStart: 1,
                          gridRowEnd: 2,
                        }}
                      >
                        {config.prependHeader}
                      </HeaderCellComp>
                    </>
                  );
                })()}
              </tr>
            ) : null}
            {headerGroups.map((headerGroup, groupIndex) => {
              let isFirstUnpinnedSeen = false;

              const isLastRow = groupIndex === lastRowIndex;

              const isLastGroupRow = groupIndex === lastGroupRowIndex;

              const renderHeaderCell = (
                col: Column<TRowData>,
                extraClassName?: string,
                headerDropShadowOpts?: { isLastPinnedLeft: boolean },
              ) => {
                const header = headerGroup.headers.find((h) => h.column.id === col.id);

                if (!header || header.isPlaceholder) return null;

                const gridItem = getHeaderGridItem(header)!;
                const { className: pinningClass, style: pinningStyle } = getPinningClassesAndStyles(
                  header.column,
                );

                const columnMeta = header.column.columnDef.meta;
                const isBlockGap = !!columnMeta?.isBlockGap;
                const isSeparator = !!columnMeta?.isSeparator;
                const headerClassName = columnMeta?.thClassName;
                const isFluid = !!columnMeta?.isFluid;
                const isSpanAllRows = !!columnMeta?.spanAllRows;
                const headerInlineStyles =
                  typeof columnMeta?.thStyles === 'function'
                    ? columnMeta.thStyles(table)
                    : columnMeta?.thStyles;

                const headerGridStyle = getHeaderCellGridStyle(gridItem, header);
                const cellGridRowStart =
                  typeof headerGridStyle.gridRowStart === 'number'
                    ? headerGridStyle.gridRowStart
                    : 1;
                let cellGridRowEnd = isSpanAllRows
                  ? lastHeaderGridLine
                  : typeof headerGridStyle.gridRowEnd === 'number'
                    ? headerGridStyle.gridRowEnd
                    : lastRowIndex + 1;

                if (isLastRow && typeof cellGridRowStart === 'number') {
                  cellGridRowEnd = Math.max(cellGridRowEnd, lastHeaderGridLine);
                }

                const spansMultipleHeaderRows = cellGridRowEnd - cellGridRowStart > 1;
                const stretchHeaderCellHeight =
                  spansMultipleHeaderRows ||
                  isSpanAllRows ||
                  !!columnMeta?.headerCellStretch;
                const cellReachesTop = groupIndex === 0 || cellGridRowStart === 1;
                const cellReachesBottom = isLastRow || cellGridRowEnd > lastRowIndex + 1;
                const topBorderOnly = config.firstHeaderRowBorder && cellReachesTop;

                const leafRowStart1Based = lastGroupRowIndex >= 0 ? lastGroupRowIndex + 2 : -1;
                const cellEndsAtGroupBoundary =
                  lastGroupRowIndex >= 0 &&
                  !isSeparator &&
                  (isLastGroupRow || cellGridRowEnd === leafRowStart1Based);

                const keepHeaderDropShadow =
                  !config.headerDropShadowPinnedColumnOnly ||
                  (header.column.getIsPinned() === 'left' &&
                    headerDropShadowOpts?.isLastPinnedLeft);

                return (
                  <HeaderCellComp
                    key={header.id}
                    width={isFluid ? undefined : header.getSize()}
                    className={clsx(
                      pinningClass,
                      headerClassName,
                      extraClassName,
                      stretchHeaderCellHeight && '!h-full !min-h-0 !max-h-none !items-stretch',
                      !keepHeaderDropShadow && '!shadow-none',
                      header.column.columnDef.meta?.tooltipText && 'has-tooltip-indicator',
                      topBorderOnly &&
                        !isSeparator &&
                        !isBlockGap &&
                        '!border-t !border-t-gray-600 !border-l-0 !border-r-0 !border-b-0',
                      cellReachesBottom &&
                        !topBorderOnly &&
                        !isSeparator &&
                        !isBlockGap &&
                        'border-b border-b-gray-600',
                      !cellReachesBottom &&
                        !topBorderOnly &&
                        cellEndsAtGroupBoundary &&
                        !isBlockGap &&
                        'border-b border-b-gray-300',
                    )}
                    style={{
                      gridColumn: headerGridStyle.gridColumn,
                      gridRowStart: cellGridRowStart + prependRowOffset,
                      gridRowEnd: cellGridRowEnd + prependRowOffset,
                      ...(isFluid ? { ...pinningStyle, width: undefined } : pinningStyle),
                      ...(isFluid ? { justifySelf: 'stretch', minWidth: 0 } : undefined),
                      ...headerInlineStyles,
                    }}
                    isSeparator={isSeparator}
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
                  {headerGroup.headers.map((header, headerIndexInGroup) => {
                    if (header.isPlaceholder || header.column.columnDef.meta?.hideHeader)
                      return null;

                    const actualIndex = header.index;
                    const isLastPinnedLeft = header.id === lastPinnedLeftId;

                    const isUnpinned = header.column.getIsPinned() !== 'left';
                    const isFirstUnpinned =
                      config.enableLeftShadow && isUnpinned && !isFirstUnpinnedSeen;

                    if (isUnpinned) {
                      isFirstUnpinnedSeen = true;
                    }

                    const prevHeader =
                      headerIndexInGroup > 0 ? headerGroup.headers[headerIndexInGroup - 1] : null;
                    const prevIsSeparator = !!prevHeader?.column.columnDef.meta?.isSeparator;
                    const currentIsSeparator = !!header.column.columnDef.meta?.isSeparator;
                    const shouldRenderLeftBorder =
                      actualIndex > 0 &&
                      !(config.firstHeaderRowBorder && groupIndex === 0) &&
                      !prevIsSeparator &&
                      !currentIsSeparator &&
                      !header.column.columnDef.meta?.isBlockGap;

                    return renderHeaderCell(
                      header.column,
                      clsx(
                        shouldRenderLeftBorder && 'border-l',
                        isFirstUnpinned && 'first-unpinned-cell-shadow',
                        isLastPinnedLeft && 'pinned-left-edge-shadow',
                      ),
                      { isLastPinnedLeft },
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
            renderExpandedRow={renderExpandedRow}
            getIsRowExpanded={getIsRowExpanded}
            accordionHeight={accordionHeight}
            renderPinnedRow={renderPinnedRow}
          />
        </table>
      </div>
      {isSubLoading && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center py-6 ">
          <div className="flex items-center justify-center rounded-full bg-white p-2">
            <Spinner size={60} />
          </div>
        </div>
      )}
      {isLoading && <TableLoadingOverlay />}
    </div>
  );
};

export default TanstackTable;
