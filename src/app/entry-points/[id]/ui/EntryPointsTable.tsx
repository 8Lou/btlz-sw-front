'use client';

import { useMemo, useState } from 'react';
import {
  FILTER_BLOCK_ROWS,
  PRODUCTS_MOCK,
  SOURCE_BLOCK_ROWS,
  SOURCE_HEADER_PRODUCT,
} from '../mocks';
import type { FilterDimension } from '../types';
import { useEntryPointsSort } from '../lib/useEntryPointsSort';
import { useGradientMaxes } from '../lib/useGradientMaxes';
import EntryPointsProductPicker from './EntryPointsProductPicker';
import FilterDimensionSelect from './FilterDimensionSelect';
import MetricRow from './MetricRow';
import StickyHeader from './StickyHeader';
import TableCard from './TableCard';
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

const EntryPointsTable = ({ workspaceId }: Props) => {
  const [picked, setPicked] = useState<PickedProduct | null>(null);
  const [filterPrimary, setFilterPrimary] = useState<FilterDimension>('all');
  const [filterSecondary, setFilterSecondary] = useState<FilterDimension>('all');
  const { sortColumn, sortDir, handleSort } = useEntryPointsSort();
  const gradientMaxes = useGradientMaxes();

  const productRows = useMemo(() => {
    const flat = PRODUCTS_MOCK.flatMap((product) => product.rows.map((row) => ({ product, row })));
    if (!sortColumn) return flat;
    return [...flat].sort((a, b) => {
      const av = Number(a.row[sortColumn]) || 0;
      const bv = Number(b.row[sortColumn]) || 0;
      return sortDir === 'desc' ? bv - av : av - bv;
    });
  }, [sortColumn, sortDir]);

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

  const sourceLeftCell = (
    <div className={styles.product}>
      <div
        className={styles.productImage}
        aria-label={displayedTitle}
        style={
          picked?.imageUrl
            ? {
                background: `url(${picked.imageUrl}) center/cover no-repeat, linear-gradient(135deg, #f0f0f0 0%, #d8d8d8 100%)`,
              }
            : undefined
        }
      />
    </div>
  );

  const filterLeftCell = (
    <div>
      <div className={styles.filterTitle}>Группировка по фильтрам</div>
      <div className={styles.filterStack}>
        <FilterDimensionSelect value={filterPrimary} onChange={setFilterPrimary} />
        <FilterDimensionSelect value={filterSecondary} onChange={setFilterSecondary} />
      </div>
    </div>
  );

  const productsLabelCell = <div className={styles.productsLabel}>Товары</div>;

  const renderProductLeftCell = (product: (typeof PRODUCTS_MOCK)[number]) => (
    <div className={styles.smallProductRow}>
      <div className={styles.smallProductImage} />
      <div className={styles.smallProductMeta}>
        <span className={styles.smallProductTitle} title={product.title}>
          {product.title}
        </span>
        <span className={styles.smallProductArticle} title={product.article}>
          {product.article}
        </span>
      </div>
    </div>
  );

  return (
    <div className={styles.scroll}>
      <div className={styles.rail}>
        <StickyHeader picker={picker} />

        <TableCard>
          {sourceProduct.rows.map((row, idx) => (
            <MetricRow
              key={`src-${idx}`}
              row={row}
              leftCell={idx === 0 ? sourceLeftCell : undefined}
              leftRowSpan={idx === 0 ? sourceProduct.rows.length : undefined}
              gradientMaxes={gradientMaxes}
            />
          ))}
        </TableCard>

        <TableCard>
          {FILTER_BLOCK_ROWS.map((row, idx) => (
            <MetricRow
              key={`filter-${idx}`}
              row={row}
              leftCell={idx === 0 ? filterLeftCell : undefined}
              leftRowSpan={idx === 0 ? FILTER_BLOCK_ROWS.length : undefined}
              gradientMaxes={gradientMaxes}
            />
          ))}
        </TableCard>

        <TableCard>
          <MetricRow
            row={SOURCE_BLOCK_ROWS[0]}
            leftCell={productsLabelCell}
            isSortable
            sortColumn={sortColumn}
            sortDir={sortDir}
            onSort={handleSort}
            hasMarginGradient
            gradientMaxes={gradientMaxes}
          />
          {productRows.map(({ product, row }) => (
            <MetricRow
              key={`${product.productId}-${row.source}`}
              row={row}
              leftCell={renderProductLeftCell(product)}
              hasMarginGradient
              gradientMaxes={gradientMaxes}
            />
          ))}
        </TableCard>
      </div>
    </div>
  );
};

export default EntryPointsTable;
