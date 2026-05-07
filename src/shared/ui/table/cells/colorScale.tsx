import type { CSSProperties } from 'react';
import { colorMixCss } from '@/shared/lib/color-scale';

type Color = string;

interface ColorScaleOptions {
  colors: readonly Color[];
  breakpoints: number[];
}

export type ColorScaleFunction = (value: number) => Color;

export interface ThresholdColorRule {
  color: Color;
  equals?: number;
  lt?: number;
  lte?: number;
  gt?: number;
  gte?: number;
}

export interface ColorMixStop {
  t: number;
  color: Color;
}

function hexToRgb(hex: Color): [number, number, number] {
  const clean = hex.replace('#', '');
  const int = parseInt(clean, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function rgbToHex(r: number, g: number, b: number): Color {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

function interpolateColor(colorA: Color, colorB: Color, t: number): Color {
  const [r1, g1, b1] = hexToRgb(colorA);
  const [r2, g2, b2] = hexToRgb(colorB);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function isAscending(arr: number[]): boolean {
  return arr.every((v, i) => i === 0 || v > arr[i - 1]);
}

/**
 * @example
 * const scale = createColorScale({
 *   colors: ["#e74c3c", "#f1c40f", "#27ae60"],
 *   breakpoints: [10, 15, 25],
 * });
 * scale(10); // "#e74c3c"
 * scale(15); // "#f1c40f"
 * scale(25); // "#27ae60"
 */
export function createColorScale(options: ColorScaleOptions): ColorScaleFunction {
  const { colors, breakpoints } = options;

  if (colors.length < 2) {
    throw new Error('At least 2 colors are required');
  }
  if (breakpoints.length < 2) {
    throw new Error('At least 2 breakpoints are required (min and max)');
  }
  if (!isAscending(breakpoints)) {
    throw new Error('Breakpoints must be in strictly ascending order');
  }

  const min = breakpoints[0];
  const max = breakpoints[breakpoints.length - 1];
  const bpSegments = breakpoints.length - 1;
  const colorSegments = colors.length - 1;

  return function getColor(value: number): Color {
    if (value <= min) return colors[0];
    if (value >= max) return colors[colors.length - 1];

    let t = 0;
    for (let i = 0; i < bpSegments; i++) {
      if (value <= breakpoints[i + 1]) {
        const localT = (value - breakpoints[i]) / (breakpoints[i + 1] - breakpoints[i]);
        t = (i + localT) / bpSegments;
        break;
      }
    }

    const scaled = t * colorSegments;
    const index = Math.min(Math.floor(scaled), colorSegments - 1);
    const remainder = scaled - index;

    return interpolateColor(colors[index], colors[index + 1], remainder);
  };
}

function matchesThresholdRule(value: number, rule: ThresholdColorRule): boolean {
  if (rule.equals !== undefined && value !== rule.equals) return false;
  if (rule.lt !== undefined && !(value < rule.lt)) return false;
  if (rule.lte !== undefined && !(value <= rule.lte)) return false;
  if (rule.gt !== undefined && !(value > rule.gt)) return false;
  if (rule.gte !== undefined && !(value >= rule.gte)) return false;
  return true;
}

export function createThresholdColorScale(
  rules: readonly ThresholdColorRule[],
  defaultColor: Color = '',
): ColorScaleFunction {
  return (value: number) => {
    return rules.find((rule) => matchesThresholdRule(value, rule))?.color ?? defaultColor;
  };
}

export function createColorMixScale(stops: readonly ColorMixStop[]): ColorScaleFunction {
  if (stops.length < 2) {
    throw new Error('At least 2 stops are required');
  }

  const sortedStops = [...stops].sort((a, b) => a.t - b.t);

  return (value: number) => {
    const clamped = Math.min(1, Math.max(0, value));
    for (let i = 0; i < sortedStops.length - 1; i++) {
      const a = sortedStops[i];
      const b = sortedStops[i + 1];
      if (clamped <= b.t) {
        const span = b.t - a.t;
        const localT = span === 0 ? 0 : (clamped - a.t) / span;
        return colorMixCss(a.color, b.color, localT);
      }
    }

    return sortedStops[sortedStops.length - 1].color;
  };
}

export function getComparisonColor(
  value: number | null | undefined,
  benchmark: number | null | undefined,
  options: { pass?: Color; fail?: Color; equalPasses?: boolean; fallback?: Color } = {},
): Color {
  if (
    value == null ||
    benchmark == null ||
    !Number.isFinite(value) ||
    !Number.isFinite(benchmark)
  ) {
    return options.fallback ?? '';
  }

  const equalPasses = options.equalPasses ?? true;
  const passes = equalPasses ? value >= benchmark : value > benchmark;
  return passes
    ? (options.pass ?? COLOR_SCALE_COLORS.cell.positive)
    : (options.fail ?? COLOR_SCALE_COLORS.cell.negative);
}

export function getOrderedComparisonColor(
  value: number | null | undefined,
  benchmark: number | null | undefined,
  options: { greater: Color; less: Color; equal: Color; fallback?: Color },
): Color {
  if (
    value == null ||
    benchmark == null ||
    !Number.isFinite(value) ||
    !Number.isFinite(benchmark)
  ) {
    return options.fallback ?? options.equal;
  }
  if (value > benchmark) return options.greater;
  if (value < benchmark) return options.less;
  return options.equal;
}

export const backgroundColorStyle = (color: Color | null | undefined): CSSProperties =>
  color ? { backgroundColor: color } : {};

const COLORS = {
  WHITE: '#ffffff',
  PINK: '#f4cccc',
  RED: '#e67c73',
  ORANGE: '#f3a96d',
  YELLOW: '#fbd880',
  MARGIN_MID: '#ffd667',
  GREEN_LIGHT: '#abc978',
  GREEN: '#57bb8a',
} as const;

export const MARGIN_PLAN_DIVERGING_HEX = {
  low: COLORS.RED,
  mid: COLORS.MARGIN_MID,
  high: COLORS.GREEN,
} as const;

export const COLOR_SCALE_COLORS = {
  hex: COLORS,
  cell: {
    positive: 'var(--color-cell-positive)',
    negative: 'var(--color-cell-negative)',
    warning: 'var(--color-cell-warning)',
  },
  semantic: {
    positiveSoft: 'var(--color-semantic-positive-soft)',
    negativeSoft: 'var(--color-cell-negative)',
  },
  text: {
    white: 'var(--color-white)',
  },
  planMargin: {
    low: 'var(--color-margin-scale-low)',
    mid: 'var(--color-margin-scale-mid)',
    high: 'var(--color-margin-scale-high)',
  },
  token: {
    white: 'var(--color-white)',
    red600: 'var(--color-red-600)',
    mint150: 'var(--color-mint-150)',
    green150: 'var(--color-green-150)',
    green250: 'var(--color-green-250)',
    green300: 'var(--color-green-300)',
    lime300: 'var(--color-lime-300)',
    yellow120: 'var(--color-yellow-120)',
    yellow260: 'var(--color-yellow-260)',
    yellow280: 'var(--color-yellow-280)',
    yellow300: 'var(--color-yellow-300)',
    yellow320: 'var(--color-yellow-320)',
    orange250: 'var(--color-orange-250)',
    orange300: 'var(--color-orange-300)',
    orange350: 'var(--color-orange-350)',
    coral300: 'var(--color-coral-300)',
    coral350: 'var(--color-coral-350)',
  },
  className: {
    cellPositive: 'bg-cell-positive',
    cellNegative: 'bg-cell-negative',
    purple100: 'bg-purple-100',
  },
} as const;

const COST_PER_PIECE_KRRR_SCALE = [
  { equals: 0, color: '#FFFFFF' },
  { lt: 0.2, color: '#EA9999' },
  { lt: 0.3, color: '#F4CCCC' },
  { lt: 0.5, color: '#FDE5CD' },
  { lt: 0.7, color: '#D9EAD3' },
  { lt: 0.8, color: '#94C47D' },
  { gte: 0.8, color: '#57BB8A' },
] as const;

const FLAT_RATE_CPC_SHARE_GRADIENT_STOPS: readonly ColorMixStop[] = [
  { t: 0, color: COLOR_SCALE_COLORS.token.white },
  { t: 0.1, color: COLOR_SCALE_COLORS.token.green250 },
  { t: 0.2, color: COLOR_SCALE_COLORS.token.lime300 },
  { t: 0.3, color: COLOR_SCALE_COLORS.token.yellow280 },
  { t: 0.4, color: COLOR_SCALE_COLORS.token.yellow260 },
  { t: 0.5, color: COLOR_SCALE_COLORS.token.yellow300 },
  { t: 0.6, color: COLOR_SCALE_COLORS.token.orange250 },
  { t: 0.7, color: COLOR_SCALE_COLORS.token.orange300 },
  { t: 0.8, color: COLOR_SCALE_COLORS.token.orange350 },
  { t: 0.9, color: COLOR_SCALE_COLORS.token.coral300 },
  { t: 1, color: COLOR_SCALE_COLORS.token.coral350 },
] as const;

const CHECKLIST_CONVERSION_SUM_STOPS = [
  '#56BA89',
  '#ABC978',
  '#FED566',
  '#F3A96C',
  '#E67B73',
] as const;

const CHECKLIST_CARD_CR_GRADIENT_STOPS = [
  '#E99899',
  '#F4B780',
  '#FED565',
  '#B8C256',
  '#70AC47',
] as const;

const CHECKLIST_NEGATIVE_STOPS = ['#ffffff', '#E67B73'] as const;
const CHECKLIST_WARNING_STOPS = ['#ffffff', '#FFD666'] as const;
const CHECKLIST_AVG_PRICE_STOPS = ['#FFFFFF', '#E67C73'] as const;
const CHECKLIST_WHITE_TO_GREEN_STOPS = ['#FFFFFF', '#57BB89'] as const;
const CHECKLIST_SPP_GREEN_STOPS = ['#D4EDE2', '#57BB89'] as const;
const CHECKLIST_WARNINGS_SEVERITY_STOPS = ['#F4CCCC', '#EA9999', '#E06666'] as const;

const ENTRY_POINTS_SHARE_STOPS = [COLORS.WHITE, COLORS.MARGIN_MID] as const;
const ENTRY_POINTS_POTENTIAL_STOPS = [COLORS.WHITE, COLORS.GREEN] as const;
const ENTRY_POINTS_DRR_STOPS = [COLORS.WHITE, COLORS.RED] as const;

export const COLOR_SCALES = {
  threshold: createThresholdColorScale,
  colorMix: createColorMixScale,
  costPerPieceKrrr: () => createThresholdColorScale(COST_PER_PIECE_KRRR_SCALE),
  flatRateCpcShare: () => createColorMixScale(FLAT_RATE_CPC_SHARE_GRADIENT_STOPS),
  flatRateClicks: () =>
    createColorMixScale([
      { t: 0, color: COLOR_SCALE_COLORS.token.white },
      { t: 1, color: COLOR_SCALE_COLORS.token.green300 },
    ]),
  flatRateClicksRs: () =>
    createColorMixScale([
      { t: 0, color: COLOR_SCALE_COLORS.token.green150 },
      { t: 1, color: COLOR_SCALE_COLORS.token.green300 },
    ]),
  flatRateCpm: () =>
    createColorMixScale([
      { t: 0, color: COLOR_SCALE_COLORS.token.white },
      { t: 1, color: COLOR_SCALE_COLORS.token.yellow320 },
    ]),
  flatRateCpmRs: () =>
    createColorMixScale([
      { t: 0, color: COLOR_SCALE_COLORS.token.yellow120 },
      { t: 1, color: COLOR_SCALE_COLORS.token.yellow320 },
    ]),
  unit: (breakpoints: number[]) => {
    return createColorScale({
      colors: [COLORS.RED, COLORS.YELLOW, COLORS.GREEN],
      breakpoints: breakpoints,
    });
  },
  checklist: (breakpoints: number[]) => {
    return createColorScale({
      colors: [COLORS.WHITE, COLORS.GREEN],
      breakpoints: breakpoints,
    });
  },
  cr: (breakpoints: number[]) => {
    return createColorScale({
      colors: [COLORS.PINK, COLORS.ORANGE, COLORS.YELLOW, COLORS.GREEN_LIGHT, COLORS.GREEN],
      breakpoints: breakpoints,
    });
  },
  conversionsSumGradient: () =>
    createColorScale({
      colors: CHECKLIST_CONVERSION_SUM_STOPS,
      breakpoints: [0, 1],
    }),
  conversionsCardCrGradient: () =>
    createColorScale({
      colors: CHECKLIST_CARD_CR_GRADIENT_STOPS,
      breakpoints: [0, 1],
    }),
  checklistNegative: (breakpoints: number[]) =>
    createColorScale({
      colors: CHECKLIST_NEGATIVE_STOPS,
      breakpoints,
    }),
  checklistWarning: (breakpoints: number[]) =>
    createColorScale({
      colors: CHECKLIST_WARNING_STOPS,
      breakpoints,
    }),
  checklistAvgPrice: (breakpoints: number[]) =>
    createColorScale({
      colors: CHECKLIST_AVG_PRICE_STOPS,
      breakpoints,
    }),
  checklistWhiteToGreen: (breakpoints: number[]) =>
    createColorScale({
      colors: CHECKLIST_WHITE_TO_GREEN_STOPS,
      breakpoints,
    }),
  checklistSppGreen: (breakpoints: number[]) =>
    createColorScale({
      colors: CHECKLIST_SPP_GREEN_STOPS,
      breakpoints,
    }),
  entryPointsShare: () =>
    createColorScale({
      colors: ENTRY_POINTS_SHARE_STOPS,
      breakpoints: [0, 1],
    }),
  entryPointsPotential: () =>
    createColorScale({
      colors: ENTRY_POINTS_POTENTIAL_STOPS,
      breakpoints: [0, 1],
    }),
  entryPointsDrr: () =>
    createColorScale({
      colors: ENTRY_POINTS_DRR_STOPS,
      breakpoints: [0, 1],
    }),
  entryPointsMargin: () =>
    createColorScale({
      colors: [
        MARGIN_PLAN_DIVERGING_HEX.low,
        MARGIN_PLAN_DIVERGING_HEX.mid,
        MARGIN_PLAN_DIVERGING_HEX.high,
      ],
      breakpoints: [10, 15, 25],
    }),
  checklistWarningsSeverity: () =>
    createColorScale({
      colors: CHECKLIST_WARNINGS_SEVERITY_STOPS,
      breakpoints: [1, 2, 3],
    }),
};
