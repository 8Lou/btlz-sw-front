'use client';

import clsx from 'clsx';
import { useCallback, useMemo, useRef, useState, type CSSProperties, type UIEvent } from 'react';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import {
  FILTER_BLOCK_ROWS,
  PRODUCTS_FLAT_ROWS,
  PRODUCTS_MOCK,
  SOURCE_BLOCK_ROWS,
  SOURCE_HEADER_PRODUCT,
} from '../mocks';
import { COL_LEFT_WIDTH, COL_SOURCE_WIDTH, ENTRY_POINTS_BLOCKS, composeColumns } from '../blocks';
import type {
  EntryPointsProductGroup,
  EntryPointsRow,
  FilterDimension,
  UploadedReport,
} from '../model/entryPointsTypes';
import EntryPointsProductPicker from './EntryPointsProductPicker';
import EntryPointsTableBody from './EntryPointsTableBody';
import EntryPointsTableHeader from './EntryPointsTableHeader';
import FilterCardLeftCell from './FilterCardLeftCell';
import ProductSmallCard from './ProductSmallCard';
import SourceBlockHeader from './SourceBlockHeader';
import SourceCardLeftCell from './SourceCardLeftCell';
import styles from './EntryPointsTable.module.scss';

interface PickedProduct {
  nmId: number;
  title: string;
  vendorCode: string;
  imageUrl?: string;
}

interface Props {
  workspaceId: number;
  reports: UploadedReport[];
  onRemoveReport: (id: string) => void;
  onOpenUpload: () => void;
}

const useColumns = (): ColumnDef<EntryPointsRow>[] =>
  useMemo(() => composeColumns(ENTRY_POINTS_BLOCKS), []);

const findProductForRow = (row: EntryPointsRow): EntryPointsProductGroup | undefined =>
  PRODUCTS_MOCK.find((product) => row.rowId.startsWith(`${product.productId}-`));

const EntryPointsTable = ({
  workspaceId,
  reports,
  onRemoveReport,
  onOpenUpload,
}: Props) => {
  const [picked, setPicked] = useState<PickedProduct | null>(null);
  const [filterPrimary, setFilterPrimary] = useState<FilterDimension>('all');
  const [filterSecondary, setFilterSecondary] = useState<FilterDimension>('all');
  const [productsSorting, setProductsSorting] = useState<SortingState>([]);

  const columns = useColumns();
  const scrollSyncLock = useRef(false);
  const scrollContainersRef = useRef<(HTMLDivElement | null)[]>([]);

  const handleHorizontalScroll = useCallback((event: UIEvent<HTMLDivElement>) => {
    if (scrollSyncLock.current) return;

    scrollSyncLock.current = true;
    const source = event.currentTarget;
    const { scrollLeft } = source;

    scrollContainersRef.current.forEach((element) => {
      if (element && element !== source) {
        element.scrollLeft = scrollLeft;
      }
    });

    scrollSyncLock.current = false;
  }, []);

  const bindScrollContainer = useCallback(
    (index: number) => (element: HTMLDivElement | null) => {
      scrollContainersRef.current[index] = element;
    },
    [],
  );

  const sourceTable = useReactTable<EntryPointsRow>({
    columns,
    data: SOURCE_BLOCK_ROWS,
    getCoreRowModel: getCoreRowModel(),
    enableSorting: false,
    getRowId: (row) => row.rowId,
  });

  const filterTable = useReactTable<EntryPointsRow>({
    columns,
    data: FILTER_BLOCK_ROWS,
    getCoreRowModel: getCoreRowModel(),
    enableSorting: false,
    getRowId: (row) => row.rowId,
  });

  const totalRow = SOURCE_BLOCK_ROWS[0];
  const productsData = useMemo<EntryPointsRow[]>(
    () => [totalRow, ...PRODUCTS_FLAT_ROWS],
    [totalRow],
  );

  const productsTable = useReactTable<EntryPointsRow>({
    columns,
    data: productsData,
    state: {
      sorting: productsSorting,
      rowPinning: { top: [totalRow.rowId], bottom: [] },
    },
    onSortingChange: setProductsSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableSorting: true,
    enableMultiSort: false,
    sortDescFirst: true,
    keepPinnedRows: true,
    getRowId: (row) => row.rowId,
    meta: { entryPointsHasMarginGradient: true },
  });

  const sourceProduct = SOURCE_HEADER_PRODUCT;
  const displayedTitle = picked?.title ?? sourceProduct.title;
  const displayedArticle = picked ? `${picked.nmId} / ${picked.vendorCode}` : sourceProduct.article;

  const picker = (
    <EntryPointsProductPicker
      workspaceId={workspaceId}
      selectedNmId={picked?.nmId ?? null}
      onSelect={setPicked}
      fallbackTitle={displayedTitle}
      fallbackArticle={displayedArticle}
    />
  );

  const columnWidthVars = {
    '--entry-points-col-left': `${COL_LEFT_WIDTH}px`,
    '--entry-points-col-source': `${COL_SOURCE_WIDTH}px`,
  } as CSSProperties;

  return (
    <div className={styles.scroll} style={columnWidthVars}>
      <div className={styles.rail}>
        <div className={styles.stickyHeaderWrap}>
          <div className={styles.stickyHeader}>
            <div
              className={styles.cardScroll}
              ref={bindScrollContainer(0)}
              onScroll={handleHorizontalScroll}
            >
              <SourceBlockHeader
                reports={reports}
                onRemoveReport={onRemoveReport}
                onOpenUpload={onOpenUpload}
              />

              <table className={styles.table}>
                <EntryPointsTableHeader table={productsTable} leftCell={picker} />
              </table>
            </div>
          </div>
        </div>

        <div className={clsx(styles.card, styles.metricBlock, styles.sourceBlock)}>
          <div
            className={styles.cardScroll}
            ref={bindScrollContainer(1)}
            onScroll={handleHorizontalScroll}
          >
            <table className={styles.table}>
              <EntryPointsTableBody
                table={sourceTable}
                renderLeftCell={(_row, idx) =>
                  idx === 0
                    ? {
                        leftCell: (
                          <SourceCardLeftCell
                            imageUrl={picked?.imageUrl}
                            title={displayedTitle}
                          />
                        ),
                        leftRowSpan: SOURCE_BLOCK_ROWS.length,
                        showLeftCell: true,
                      }
                    : { showLeftCell: false }
                }
              />
            </table>
          </div>
        </div>

        <div className={clsx(styles.card, styles.metricBlock)}>
          <div
            className={styles.cardScroll}
            ref={bindScrollContainer(2)}
            onScroll={handleHorizontalScroll}
          >
            <table className={styles.table}>
              <EntryPointsTableBody
                table={filterTable}
                renderLeftCell={(_row, idx) =>
                  idx === 0
                    ? {
                        leftCell: (
                          <FilterCardLeftCell
                            primary={filterPrimary}
                            secondary={filterSecondary}
                            onPrimaryChange={setFilterPrimary}
                            onSecondaryChange={setFilterSecondary}
                          />
                        ),
                        leftRowSpan: FILTER_BLOCK_ROWS.length,
                        showLeftCell: true,
                      }
                    : { showLeftCell: false }
                }
              />
            </table>
          </div>
        </div>

        <div className={clsx(styles.card, styles.productsBlock)}>
          <div
            className={styles.cardScroll}
            ref={bindScrollContainer(3)}
            onScroll={handleHorizontalScroll}
          >
            <table className={styles.table}>
              <EntryPointsTableBody
                table={productsTable}
                pinnedTopRows={productsTable.getTopRows()}
                isSortableTotalRow
                renderPinnedLeftCell={() => ({
                  leftCell: <div className={styles.productsLabel}>Товары</div>,
                  showLeftCell: true,
                })}
                renderLeftCell={(row) => {
                  const product = findProductForRow(row.original);

                  if (!product) return { showLeftCell: false };

                  return {
                    leftCell: (
                      <ProductSmallCard
                        title={product.title}
                        article={product.article}
                        imageUrl={product.imageUrl}
                      />
                    ),
                    showLeftCell: true,
                  };
                }}
              />
            </table>
          </div>
        </div>
      </div>

      <div
        className={styles.horizontalScrollbar}
        ref={bindScrollContainer(4)}
        onScroll={handleHorizontalScroll}
        aria-hidden
      >
        <div className={styles.horizontalScrollbarInner} />
      </div>
    </div>
  );
};

export default EntryPointsTable;
