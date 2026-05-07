import type { CSSProperties } from 'react';
import {
  COLOR_SCALE_COLORS,
  MARGIN_PLAN_DIVERGING_HEX,
  createColorMixScale,
  createColorScale,
} from '@/shared/ui/table/cells/colorScale';
import styles from '../ui/EntryPointsTable.module.scss';

const drrzScale = createColorScale({
  colors: [COLOR_SCALE_COLORS.hex.WHITE, COLOR_SCALE_COLORS.hex.RED],
  breakpoints: [0, 30],
});

const marginScale = createColorScale({
  colors: [
    MARGIN_PLAN_DIVERGING_HEX.low,
    MARGIN_PLAN_DIVERGING_HEX.mid,
    MARGIN_PLAN_DIVERGING_HEX.high,
  ],
  breakpoints: [10, 15, 25],
});

const yellowShareScale = createColorMixScale([
  { t: 0, color: COLOR_SCALE_COLORS.hex.WHITE },
  { t: 1, color: COLOR_SCALE_COLORS.hex.MARGIN_MID },
]);

const potentialPositiveScale = createColorMixScale([
  { t: 0, color: COLOR_SCALE_COLORS.hex.WHITE },
  { t: 1, color: COLOR_SCALE_COLORS.hex.GREEN },
]);

export const drrzStyle = (value: number): CSSProperties | undefined =>
  value > 0 ? { background: drrzScale(value) } : undefined;

export const marginGradientStyle = (value: number): CSSProperties => ({
  background: marginScale(value),
});

export const yellowGradientStyle = (value: number, max: number): CSSProperties | undefined => {
  if (value <= 0 || max <= 0) return undefined;
  return { background: yellowShareScale(value / max) };
};

export const potentialStyle = (value: number | null, max: number): CSSProperties | undefined => {
  if (value === null) return undefined;
  if (value < 0) return { background: COLOR_SCALE_COLORS.hex.PINK };
  if (value <= 0 || max <= 0) return undefined;
  return { background: potentialPositiveScale(value / max) };
};

export const rkPctClass = (value: number): string => {
  if (value === 0) return '';
  if (value < 30) return styles.cellRkGreen;
  if (value < 50) return styles.cellRkPeach;
  if (value < 70) return styles.cellRkOrange;
  return styles.cellRkPink;
};

export const priceClass = (price: number, max: number): string => {
  if (max <= 0) return '';
  if (price > max) return styles.cellPriceOver;
  if (price > max * 0.7) return styles.cellPriceWarn;
  return '';
};
