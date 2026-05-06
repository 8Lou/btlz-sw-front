import clsx from 'clsx';
import type { CSSProperties, ReactNode } from 'react';
import SortIcon from '@/shared/ui/table/SortIcon';
import { SOURCE_LABEL, type EntryRow, type EntryRowMetrics, type EntrySource } from '../types';
import styles from './EntryPointsTable.module.scss';

export type SortKey = keyof EntryRowMetrics;

// Maxes per column for gradient cells (Доля + конверсии + Потенциал 10X)
export interface GradientMaxes {
  impressionsShare: number;
  clicksShare: number;
  bagsShare: number;
  ordersShare: number;
  clickToBag: number;
  bagToOrder: number;
  clickToOrder: number;
  potential10x: number;
}

interface MetricRowProps {
  row: EntryRow;
  leftCell?: ReactNode;
  leftRowSpan?: number;
  sortable?: boolean;
  sortColumn?: SortKey | null;
  sortDir?: 'asc' | 'desc';
  onSort?: (col: SortKey) => void;
  marginGradient?: boolean;
  gradientMaxes?: GradientMaxes;
}

const SRC_BG: Record<EntrySource, string> = {
  search: styles.srcSearch,
  shelves: styles.srcShelves,
  external: styles.srcExternal,
  other: styles.srcOther,
};

function fmtInt(v: number): string {
  return Math.round(v).toLocaleString('ru-RU');
}

function fmt2(v: number): string {
  return v.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtPct(v: number): string {
  return `${fmt2(v)} %`;
}

function fmtRub(v: number): string {
  if (v === 0) return '0';
  return `${fmtInt(Math.round(v))} ₽`;
}

// For "Цена" and "MAX" columns — keep 2 decimal places
function fmtRub2(v: number): string {
  if (v === 0) return '0';
  return `${fmt2(v)} ₽`;
}

// % РК conditional formatting: =0 white, <30 green, 30-50 peach, 50-70 orange, >70 pink
function rkPctClass(v: number): string {
  if (v === 0) return '';
  if (v < 30) return styles.cellRkGreen;
  if (v < 50) return styles.cellRkPeach;
  if (v < 70) return styles.cellRkOrange;
  return styles.cellRkPink;
}

// ДРРз: linear gradient #ffffff (at 0) → #e67c73 (at 30%); clamps above 30%
function drrzStyle(v: number): CSSProperties | undefined {
  if (v <= 0) return undefined;
  const t = Math.min(1, v / 30);
  const lerp = (a: number, b: number) => Math.round(a + (b - a) * t);
  const r = lerp(255, 230);
  const g = lerp(255, 124);
  const b = lerp(255, 115);
  return { background: `rgb(${r}, ${g}, ${b})` };
}

// Цена vs MAX in the same row: exceeds MAX → pink, exceeds 70% of MAX → peach
function priceClass(price: number, max: number): string {
  if (max <= 0) return '';
  if (price > max) return styles.cellPriceOver;
  if (price > max * 0.7) return styles.cellPriceWarn;
  return '';
}

// Потенциал 10X: <0 pink #f4cccc, 0 nothing, >0 white→#57bb8a gradient capped at column max.
function potentialStyle(v: number | null, max: number): CSSProperties | undefined {
  if (v === null) return undefined;
  if (v < 0) return { background: '#f4cccc' };
  if (v <= 0 || max <= 0) return undefined;
  const t = Math.min(1, v / max);
  const lerp = (a: number, b: number) => Math.round(a + (b - a) * t);
  const r = lerp(255, 87);
  const g = lerp(255, 187);
  const b = lerp(255, 138);
  return { background: `rgb(${r}, ${g}, ${b})` };
}

// White → #ffd666 gradient based on column max (used for Доля + конверсии).
function yellowGradientStyle(v: number, max: number): CSSProperties | undefined {
  if (v <= 0 || max <= 0) return undefined;
  const t = Math.min(1, v / max);
  const lerp = (a: number, b: number) => Math.round(a + (b - a) * t);
  const r = lerp(255, 255);
  const g = lerp(255, 214);
  const b = lerp(255, 102);
  return { background: `rgb(${r}, ${g}, ${b})` };
}

// Маржа до ДРР %: 3-stop gradient red(10) → yellow(15) → green(25); clamps outside.
function marginGradientStyle(v: number): CSSProperties {
  const red = [230, 124, 115]; // #e67c73
  const yellow = [245, 214, 95]; // #f5d65f
  const green = [87, 187, 138]; // #57bb8a
  const blend = (c1: number[], c2: number[], t: number) =>
    c1.map((a, i) => Math.round(a + (c2[i] - a) * t));
  let rgb: number[];
  if (v <= 10) rgb = red;
  else if (v >= 25) rgb = green;
  else if (v < 15) rgb = blend(red, yellow, (v - 10) / 5);
  else rgb = blend(yellow, green, (v - 15) / 10);
  return { background: `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` };
}

const ge = styles.groupEnd;

export default function MetricRow({
  row,
  leftCell,
  leftRowSpan,
  sortable,
  sortColumn = null,
  sortDir = 'desc',
  onSort,
  marginGradient,
  gradientMaxes,
}: MetricRowProps) {
  const isTotal = row.source === 'total';
  const srcClass = isTotal ? '' : SRC_BG[row.source as EntrySource];

  const cell = (
    col: SortKey,
    content: ReactNode,
    extraClass?: string,
    extraStyle?: CSSProperties,
  ): ReactNode => {
    if (!sortable) {
      return (
        <td className={extraClass} style={extraStyle}>
          {content}
        </td>
      );
    }
    const sortState = sortColumn === col ? sortDir : 'none';
    return (
      <td className={extraClass} style={extraStyle} onClick={() => onSort?.(col)}>
        <span className={styles.sortableCell}>
          <span>{content}</span>
          <SortIcon width={12} height={12} sortState={sortState} />
        </span>
      </td>
    );
  };

  return (
    <tr className={clsx(isTotal ? styles.totalRow : undefined, sortable && styles.sortableRow)}>
      {leftCell !== undefined && (
        <td className={styles.leftBodyCell} rowSpan={leftRowSpan}>
          {leftCell}
        </td>
      )}
      <td className={clsx(styles.sourceCell, srcClass)}>
        {isTotal ? 'Итог' : SOURCE_LABEL[row.source as EntrySource]}
      </td>

      {/* Реклама */}
      {cell('spent', fmtRub(row.spent))}
      {cell('adImpressions', fmtInt(row.adImpressions))}
      {cell('adClicks', fmtInt(row.adClicks))}
      {cell('cpm', row.cpm > 0 ? fmtRub(row.cpm) : <span className={styles.dashCell}>-</span>)}
      {cell('adPercent', fmtPct(row.adPercent), rkPctClass(row.adPercent))}
      {cell('organicPercent', fmtPct(row.organicPercent))}
      {cell('drrz', fmtPct(row.drrz), ge, drrzStyle(row.drrz))}

      {/* Маржа */}
      {cell(
        'marginPercent',
        fmtPct(row.marginPercent),
        undefined,
        marginGradient ? marginGradientStyle(row.marginPercent) : undefined,
      )}
      {cell('marginRub', fmtRub(row.marginRub), ge)}

      {/* Показы */}
      {cell('impressionsCount', fmtInt(row.impressionsCount))}
      {cell(
        'impressionsShare',
        fmtPct(row.impressionsShare),
        ge,
        gradientMaxes
          ? yellowGradientStyle(row.impressionsShare, gradientMaxes.impressionsShare)
          : undefined,
      )}

      {/* Клики */}
      {cell('clicksCount', fmtInt(row.clicksCount))}
      {cell(
        'clicksShare',
        fmtPct(row.clicksShare),
        undefined,
        gradientMaxes ? yellowGradientStyle(row.clicksShare, gradientMaxes.clicksShare) : undefined,
      )}
      {cell('ctr', fmtPct(row.ctr))}
      {cell('clicksPrice', fmtRub2(row.clicksPrice), priceClass(row.clicksPrice, row.clicksMax))}
      {cell('clicksMax', fmtRub2(row.clicksMax), ge)}

      {/* Корзины */}
      {cell('bagsCount', fmtInt(row.bagsCount))}
      {cell(
        'bagsShare',
        fmtPct(row.bagsShare),
        undefined,
        gradientMaxes ? yellowGradientStyle(row.bagsShare, gradientMaxes.bagsShare) : undefined,
      )}
      {cell(
        'clickToBag',
        fmtPct(row.clickToBag),
        undefined,
        gradientMaxes ? yellowGradientStyle(row.clickToBag, gradientMaxes.clickToBag) : undefined,
      )}
      {cell('bagsPrice', fmtRub2(row.bagsPrice), priceClass(row.bagsPrice, row.bagsMax))}
      {cell('bagsMax', fmtRub2(row.bagsMax), ge)}

      {/* Заказы */}
      {cell('ordersCount', fmtInt(row.ordersCount))}
      {cell(
        'ordersShare',
        fmtPct(row.ordersShare),
        undefined,
        gradientMaxes ? yellowGradientStyle(row.ordersShare, gradientMaxes.ordersShare) : undefined,
      )}
      {cell(
        'bagToOrder',
        fmtPct(row.bagToOrder),
        undefined,
        gradientMaxes ? yellowGradientStyle(row.bagToOrder, gradientMaxes.bagToOrder) : undefined,
      )}
      {cell('ordersPrice', fmtRub2(row.ordersPrice), priceClass(row.ordersPrice, row.ordersMax))}
      {cell('ordersMax', fmtRub2(row.ordersMax), ge)}

      {/* Конверсии */}
      {cell(
        'impressionToOrder',
        fmtPct(row.impressionToOrder),
        undefined,
        yellowGradientStyle(row.impressionToOrder, 1),
      )}
      {cell(
        'clickToOrder',
        fmtPct(row.clickToOrder),
        ge,
        gradientMaxes
          ? yellowGradientStyle(row.clickToOrder, gradientMaxes.clickToOrder)
          : undefined,
      )}

      {/* Потенциал 10X */}
      {cell(
        'potential10x',
        row.potential10x !== null ? (
          fmtInt(row.potential10x)
        ) : (
          <span className={styles.dashCell}>-</span>
        ),
        styles.potentialCol,
        gradientMaxes ? potentialStyle(row.potential10x, gradientMaxes.potential10x) : undefined,
      )}
    </tr>
  );
}
