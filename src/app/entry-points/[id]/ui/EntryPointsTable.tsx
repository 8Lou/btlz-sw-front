'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { useParams } from 'next/navigation';
import { parseRouteParam } from '@/utils/webUtils';
import { Select } from '@/shared/ui/select/Select';
import {
  FILTER_BLOCK_ROWS,
  PRODUCTS_MOCK,
  SOURCE_HEADER_PRODUCT,
  SOURCE_BLOCK_ROWS,
} from '../mocks';
import { FILTER_LABEL, type FilterDimension } from '../types';
import EntryPointsProductPicker from './EntryPointsProductPicker';
import MetricRow, { type GradientMaxes, type SortKey } from './MetricRow';
import type { EntryRow } from '../types';
import styles from './EntryPointsTable.module.scss';

const FILTER_OPTIONS: FilterDimension[] = ['all', 'cabinet', 'category', 'brand', 'splice'];
const FILTER_LABEL_TO_KEY: Record<string, FilterDimension> = Object.fromEntries(
  FILTER_OPTIONS.map((k) => [FILTER_LABEL[k], k]),
);
const FILTER_OPTION_LABELS = FILTER_OPTIONS.map((k) => FILTER_LABEL[k]);

const COL_LEFT = 200;
const COL_SOURCE = 120;
const COL_METRIC = 86;
const COL_POTENTIAL = 86;
const METRIC_COL_COUNT = 28;

function ColGroup() {
  return (
    <colgroup>
      <col style={{ width: COL_LEFT }} />
      <col style={{ width: COL_SOURCE }} />
      {Array.from({ length: METRIC_COL_COUNT }, (_, i) => (
        <col key={i} style={{ width: COL_METRIC }} />
      ))}
      <col style={{ width: COL_POTENTIAL }} />
    </colgroup>
  );
}

function Dropdown({
  value,
  onChange,
}: {
  value: FilterDimension;
  onChange: (v: FilterDimension) => void;
}) {
  return (
    <Select
      value={FILTER_LABEL[value]}
      onChange={(label) => {
        const key = FILTER_LABEL_TO_KEY[label];
        if (key) onChange(key);
      }}
      options={FILTER_OPTION_LABELS}
      size="sm"
    />
  );
}

interface CardProps {
  children: ReactNode;
}

function Card({ children }: CardProps) {
  return (
    <div className={styles.card}>
      <table className={styles.table}>
        <ColGroup />
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function StickyHeader({ picker }: { picker: ReactNode }) {
  const blue = styles.groupBlue;
  const yellow = styles.groupYellow;
  const amber = styles.groupAmber;
  const green = styles.groupGreen;
  const ge = styles.groupEnd;

  return (
    <div className={styles.stickyHeader}>
      <table className={styles.table}>
        <ColGroup />
        <thead>
          <tr className={styles.groupRow}>
            <th rowSpan={2} className={styles.leftHeaderCell}>
              <div className={styles.leftHeaderInner}>{picker}</div>
            </th>
            <th rowSpan={2} className={styles.sourceColHeader}>
              Источник
            </th>
            <th colSpan={7} className={blue}>
              Реклама
            </th>
            <th colSpan={2} className={blue}>
              Маржа до ДРР
            </th>
            <th colSpan={2} className={yellow}>
              Показы
            </th>
            <th colSpan={5} className={amber}>
              Клики
            </th>
            <th colSpan={5} className={amber}>
              Корзины
            </th>
            <th colSpan={5} className={amber}>
              Заказы
            </th>
            <th colSpan={2} className={green}>
              Конверсии
            </th>
            <th rowSpan={2} className={`${blue} ${styles.potentialCol}`}>
              Потенциал
              <br />
              10X
            </th>
          </tr>
          <tr className={styles.subRow}>
            <th className={blue}>Потрачено</th>
            <th className={blue}>Показов РК</th>
            <th className={blue}>Кликов РК</th>
            <th className={blue}>CPM</th>
            <th className={blue}>% РК</th>
            <th className={blue}>% Органики</th>
            <th className={`${blue} ${ge}`}>ДРРз</th>
            <th className={blue}>%</th>
            <th className={`${blue} ${ge}`}>Руб.</th>
            <th className={yellow}>Кол-во</th>
            <th className={`${yellow} ${ge}`}>Доля</th>
            <th className={amber}>Кол-во</th>
            <th className={amber}>Доля</th>
            <th className={amber}>CTR</th>
            <th className={amber}>Цена</th>
            <th className={`${amber} ${ge}`}>MAX</th>
            <th className={amber}>Кол-во</th>
            <th className={amber}>Доля</th>
            <th className={amber}>Клик→Корз.</th>
            <th className={amber}>Цена</th>
            <th className={`${amber} ${ge}`}>MAX</th>
            <th className={amber}>Кол-во</th>
            <th className={amber}>Доля</th>
            <th className={amber}>Корз.→Заказ</th>
            <th className={amber}>Цена</th>
            <th className={`${amber} ${ge}`}>MAX</th>
            <th className={green}>Показ→Заказ</th>
            <th className={`${green} ${ge}`}>Клик→Заказ</th>
          </tr>
        </thead>
      </table>
    </div>
  );
}

export default function EntryPointsTable() {
  const params = useParams();
  const workspaceId = parseRouteParam(params?.id) ?? 0;

  const [picked, setPicked] = useState<{
    nmId: number;
    title: string;
    vendorCode: string;
    imageUrl?: string;
  } | null>(null);
  const [filterPrimary, setFilterPrimary] = useState<FilterDimension>('all');
  const [filterSecondary, setFilterSecondary] = useState<FilterDimension>('all');
  const [sortColumn, setSortColumn] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // Cycle: none → desc → asc → none (third click clears the sort)
  const handleSort = (col: SortKey) => {
    if (sortColumn !== col) {
      setSortColumn(col);
      setSortDir('desc');
      return;
    }
    if (sortDir === 'desc') {
      setSortDir('asc');
    } else {
      setSortColumn(null);
      setSortDir('desc');
    }
  };

  // Flat list of (product, row) pairs. When sortColumn is set, rows are sorted globally
  // by the chosen metric — not grouped by product anymore — so visible cell values go
  // monotonically from top to bottom.
  const productRows = useMemo(() => {
    const flat = PRODUCTS_MOCK.flatMap((p) => p.rows.map((row) => ({ product: p, row })));
    if (!sortColumn) return flat;
    return [...flat].sort((a, b) => {
      const av = Number(a.row[sortColumn]) || 0;
      const bv = Number(b.row[sortColumn]) || 0;
      return sortDir === 'desc' ? bv - av : av - bv;
    });
  }, [sortColumn, sortDir]);

  const gradientMaxes = useMemo<GradientMaxes>(() => {
    const all: EntryRow[] = [
      ...SOURCE_HEADER_PRODUCT.rows,
      ...FILTER_BLOCK_ROWS,
      SOURCE_BLOCK_ROWS[0],
      ...PRODUCTS_MOCK.flatMap((p) => p.rows),
    ];
    const max = (k: keyof GradientMaxes) => Math.max(0, ...all.map((r) => Number(r[k]) || 0));
    return {
      impressionsShare: max('impressionsShare'),
      clicksShare: max('clicksShare'),
      bagsShare: max('bagsShare'),
      ordersShare: max('ordersShare'),
      clickToBag: max('clickToBag'),
      bagToOrder: max('bagToOrder'),
      clickToOrder: max('clickToOrder'),
      potential10x: max('potential10x'),
    };
  }, []);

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
        <Dropdown value={filterPrimary} onChange={setFilterPrimary} />
        <Dropdown value={filterSecondary} onChange={setFilterSecondary} />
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

        <Card>
          {sourceProduct.rows.map((row, idx) => (
            <MetricRow
              key={`src-${idx}`}
              row={row}
              leftCell={idx === 0 ? sourceLeftCell : undefined}
              leftRowSpan={idx === 0 ? sourceProduct.rows.length : undefined}
              gradientMaxes={gradientMaxes}
            />
          ))}
        </Card>

        <Card>
          {FILTER_BLOCK_ROWS.map((row, idx) => (
            <MetricRow
              key={`filter-${idx}`}
              row={row}
              leftCell={idx === 0 ? filterLeftCell : undefined}
              leftRowSpan={idx === 0 ? FILTER_BLOCK_ROWS.length : undefined}
              gradientMaxes={gradientMaxes}
            />
          ))}
        </Card>

        <Card>
          <MetricRow
            row={SOURCE_BLOCK_ROWS[0]}
            leftCell={productsLabelCell}
            sortable
            sortColumn={sortColumn}
            sortDir={sortDir}
            onSort={handleSort}
            marginGradient
            gradientMaxes={gradientMaxes}
          />
          {productRows.map(({ product, row }, idx) => (
            <MetricRow
              key={`${product.productId}-${row.source}-${idx}`}
              row={row}
              leftCell={renderProductLeftCell(product)}
              marginGradient
              gradientMaxes={gradientMaxes}
            />
          ))}
        </Card>
      </div>
    </div>
  );
}
