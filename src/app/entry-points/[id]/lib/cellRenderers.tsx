import type { CSSProperties, ReactNode } from 'react';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';
import { formatNumber } from '@/utils/format';
import type {
  AdPercentState,
  EntryPointsRow,
  MetricCell,
  PriceState,
} from '../model/entryPointsTypes';
import styles from '../ui/EntryPointsTable.module.scss';

const DASH = '-';

const shareScale = COLOR_SCALES.entryPointsShare();
const drrScale = COLOR_SCALES.entryPointsDrr();
const potentialScale = COLOR_SCALES.entryPointsPotential();
const marginScale = COLOR_SCALES.entryPointsMargin();

export const renderInt = (value: number): string => formatNumber(value, 0);

export const renderRub = (value: number): ReactNode => {
  if (value === 0) return '0';

  return `${formatNumber(value, 0)} ₽`;
};

export const renderRub2 = (value: number): ReactNode => {
  if (value === 0) return '0';

  return `${formatNumber(value, 2)} ₽`;
};

export const renderPct = (value: number, fractionDigits = 2): string =>
  `${formatNumber(value, fractionDigits)} %`;

export const renderCpm = (value: number): ReactNode =>
  value > 0 ? renderRub(value) : <span className={styles.dashCell}>{DASH}</span>;

export const renderPotentialValue = (value: number | null): ReactNode => {
  if (value === null) return <span className={styles.dashCell}>{DASH}</span>;

  return renderInt(value);
};

export const adPercentClassName = (state: AdPercentState): string | undefined => {
  switch (state) {
    case 'green':
      return styles.cellRkGreen;
    case 'peach':
      return styles.cellRkPeach;
    case 'orange':
      return styles.cellRkOrange;
    case 'pink':
      return styles.cellRkPink;
    case 'none':
    default:
      return undefined;
  }
};

export const priceClassName = (state: PriceState): string | undefined => {
  switch (state) {
    case 'over':
      return styles.cellPriceOver;
    case 'warn':
      return styles.cellPriceWarn;
    case 'none':
    default:
      return undefined;
  }
};

export const shareGradientStyle = (cell: MetricCell): CSSProperties | undefined => {
  if (cell.gradientValue === undefined || cell.gradientValue <= 0) return undefined;

  return { background: shareScale(cell.gradientValue) };
};

export const drrGradientStyle = (cell: MetricCell): CSSProperties | undefined => {
  if (cell.value === null || cell.value <= 0) return undefined;

  if (cell.gradientValue === undefined) return undefined;

  return { background: drrScale(cell.gradientValue) };
};

export const marginGradientStyle = (cell: MetricCell): CSSProperties | undefined => {
  if (cell.value === null) return undefined;

  return { background: marginScale(cell.value) };
};

export const potentialGradientStyle = (cell: MetricCell): CSSProperties | undefined => {
  if (cell.value === null) return undefined;

  if (cell.value < 0) return { background: 'var(--color-cell-negative)' };

  if (cell.gradientValue === undefined || cell.gradientValue <= 0) return undefined;

  return { background: potentialScale(cell.gradientValue) };
};

export const isTotalRow = (row: EntryPointsRow): boolean => row.source === 'total';
