'use client';

import { useMemo, useState, type CSSProperties } from 'react';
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
} from '../model/entryPointsTypes';
import EntryPointsProductPicker from './EntryPointsProductPicker';
import EntryPointsTableBody from './EntryPointsTableBody';
import EntryPointsTableHeader from './EntryPointsTableHeader';
import FilterCardLeftCell from './FilterCardLeftCell';
import ProductSmallCard from './ProductSmallCard';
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
}

const useColumns = (): ColumnDef<EntryPointsRow>[] =>
  useMemo(() => composeColumns(ENTRY_POINTS_BLOCKS), []);

const findProductForRow = (row: EntryPointsRow): EntryPointsProductGroup | undefined =>
  PRODUCTS_MOCK.find((product) => row.rowId.startsWith(`${product.productId}-`));

const EntryPointsTable = ({ workspaceId }: Props) => {
  const [picked, setPicked] = useState<PickedProduct | null>(null);
  const [filterPrimary, setFilterPrimary] = useState<FilterDimension>('all');
  const [filterSecondary, setFilterSecondary] = useState<FilterDimension>('all');
  const [productsSorting, setProductsSorting] = useState<SortingState>([]);

  const columns = useColumns();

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

  return (
    <div className={styles.scroll}>
      <div
        className={styles.rail}
        style={
          {
            '--entry-points-col-left': `${COL_LEFT_WIDTH}px`,
            '--entry-points-col-source': `${COL_SOURCE_WIDTH}px`,
          } as CSSProperties
        }
      >
        <div className={styles.stickyHeader}>
          <table className={styles.table}>
            <EntryPointsTableHeader table={productsTable} leftCell={picker} isSortable />
          </table>
        </div>

        <div className={styles.card}>
          <table className={styles.table}>
            <EntryPointsTableBody
              table={sourceTable}
              renderLeftCell={(_row, idx) =>
                idx === 0
                  ? {
                      leftCell: (
                        <SourceCardLeftCell imageUrl={picked?.imageUrl} title={displayedTitle} />
                      ),
                      leftRowSpan: SOURCE_BLOCK_ROWS.length,
                      showLeftCell: true,
                    }
                  : { showLeftCell: false }
              }
            />
          </table>
        </div>

        <div className={styles.card}>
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

        <div className={styles.card}>
          <table className={styles.table}>
            <EntryPointsTableBody
              table={productsTable}
              pinnedTopRows={productsTable.getTopRows()}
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
  );
};

export default EntryPointsTable;
