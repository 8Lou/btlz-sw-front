import { colorMixCss } from '@/shared/lib/color-scale/colorMixCss';
import { type NumericColumnScale, getPercentileBracketBackgroundStyle } from '@/shared/lib/table';
import { type CSSProperties } from 'react';

const JAM_CLUSTER_COVERAGE_BG = 'var(--color-gray-100)';
const JAM_POSITIVE_SCALE_TARGET = 'var(--color-mint-300)';
const JAM_POSITIVE_SCALE_MID = 'var(--color-mint-150)';
const JAM_CARD_CONV_POSITIVE_BG = 'var(--color-mint-125)';
const JAM_NEGATIVE_BG = 'var(--color-red-100)';
const JAM_WARNING_BG = 'var(--color-yellow-275)';
const JAM_WARNING_STRONG_BG = 'var(--color-yellow-300)';
const JAM_CELL_WARNING_BG = 'var(--color-cell-warning)';
const JAM_CELL_NEGATIVE_BG = 'var(--color-cell-negative)';
const JAM_AVERAGE_POSITION_WARNING_THRESHOLD = 50;
const JAM_AVERAGE_POSITION_NEGATIVE_THRESHOLD = 100;
const JAM_CARD_CONV_NEGATIVE_RATIO = 0.7;
const JAM_CARD_CONV_COVERAGE_RATIO = 0.7;
const JAM_ADV_PERCENT_WARNING_THRESHOLD = 0.6;
const JAM_ADV_PERCENT_NEGATIVE_THRESHOLD = 0.8;
const JAM_DRR_GRADIENT_MAX = 0.4;
const JAM_ADV_POTENTIAL_DEFAULT_MIDPOINT = 0.5;
const JAM_POSITIVE_MIDPOINT_DEFAULT_MIN = 1;
const JAM_POSITIVE_MIDPOINT_DEFAULT_RATIO = 0.5;
const JAM_CPM_WARNING_RATIO = 0.7;
const JAM_CPC_WARNING_RATIO = 0.7;

const JAM_AVERAGE_POSITION_BG = {
  default: JAM_CLUSTER_COVERAGE_BG,
  warning: JAM_CELL_WARNING_BG,
  negative: JAM_CELL_NEGATIVE_BG,
} as const;

type MidpointScaleColors = {
  low: string;
  mid: string;
  high: string;
};

function getMidpointScaleStyle(
  value: number,
  {
    minValue,
    maxValue,
    midpointValue,
    colors,
  }: {
    minValue: number;
    maxValue: number;
    midpointValue: number;
    colors: MidpointScaleColors;
  },
): CSSProperties {
  if (value <= midpointValue) {
    if (midpointValue <= minValue) {
      return { backgroundColor: colors.low };
    }

    const normalizedValue = Math.max(
      0,
      Math.min(1, (value - minValue) / (midpointValue - minValue)),
    );

    return {
      backgroundColor:
        normalizedValue === 0 ? colors.low : colorMixCss(colors.low, colors.mid, normalizedValue),
    };
  }

  if (maxValue <= midpointValue) {
    return { backgroundColor: colors.high };
  }

  const normalizedValue = Math.max(
    0,
    Math.min(1, (value - midpointValue) / (maxValue - midpointValue)),
  );

  return {
    backgroundColor:
      normalizedValue === 0 ? colors.mid : colorMixCss(colors.mid, colors.high, normalizedValue),
  };
}

export function getJamAveragePositionStyle(value: number | null | undefined): CSSProperties {
  if (!value) return { backgroundColor: JAM_AVERAGE_POSITION_BG.default };

  if (value > JAM_AVERAGE_POSITION_NEGATIVE_THRESHOLD) {
    return { backgroundColor: JAM_AVERAGE_POSITION_BG.negative };
  }

  if (value >= JAM_AVERAGE_POSITION_WARNING_THRESHOLD) {
    return { backgroundColor: JAM_AVERAGE_POSITION_BG.warning };
  }

  return { backgroundColor: JAM_AVERAGE_POSITION_BG.default };
}

export function getJamClusterCoverageStyle(value: number | null | undefined): CSSProperties {
  if (value === null || value === undefined || value === 0) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  const normalizedValue = Math.max(0, Math.min(1, value));

  return {
    backgroundColor:
      normalizedValue === 1
        ? JAM_CLUSTER_COVERAGE_BG
        : colorMixCss(JAM_NEGATIVE_BG, JAM_CLUSTER_COVERAGE_BG, normalizedValue),
  };
}

export function getJamViewsStyle(
  value: number | null | undefined,
  maxValue: number,
): CSSProperties {
  if (value === null || value === undefined || value === 0 || maxValue <= 0) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  const normalizedValue = Math.max(0, Math.min(1, value / maxValue));

  return {
    backgroundColor:
      normalizedValue === 0
        ? JAM_CLUSTER_COVERAGE_BG
        : colorMixCss(JAM_CLUSTER_COVERAGE_BG, JAM_POSITIVE_SCALE_TARGET, normalizedValue),
  };
}

export function getJamClicksStyle(
  value: number | null | undefined,
  maxValue: number,
): CSSProperties {
  return getJamViewsStyle(value, maxValue);
}

export function getJamPercentilePositiveStyle(
  value: number | null | undefined,
  scale: NumericColumnScale,
): CSSProperties {
  if (value === null || value === undefined || value === 0) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (
    scale.max === null ||
    !Number.isFinite(scale.max) ||
    scale.max <= 0 ||
    scale.columnGradientScaleUpper === null ||
    !Number.isFinite(scale.columnGradientScaleUpper) ||
    scale.min === null ||
    scale.columnGradientScaleUpper <= scale.min
  ) {
    return getJamViewsStyle(value, scale.max ?? 0);
  }

  return (
    getPercentileBracketBackgroundStyle({
      raw: value,
      columnValueMin: scale.min,
      columnValueMax: scale.max,
      columnGradientScaleUpper: scale.columnGradientScaleUpper,
      colors: {
        low: JAM_CLUSTER_COVERAGE_BG,
        mid: JAM_POSITIVE_SCALE_MID,
        high: JAM_POSITIVE_SCALE_TARGET,
      },
    }) ?? { backgroundColor: JAM_CLUSTER_COVERAGE_BG }
  );
}

export function getJamCardConvStyle(
  value: number | null | undefined,
  summary: number | null | undefined,
  coveragePerc: number | null | undefined,
): CSSProperties {
  if (value === null || value === undefined || value === 0) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (value > (summary ?? 0) && (coveragePerc ?? 0) < JAM_CARD_CONV_COVERAGE_RATIO) {
    return { backgroundColor: JAM_CARD_CONV_POSITIVE_BG };
  }

  if (value < (summary ?? 0) * JAM_CARD_CONV_NEGATIVE_RATIO) {
    return { backgroundColor: JAM_CELL_NEGATIVE_BG };
  }

  return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
}

export function getJamAdvPercentStyle(value: number | null | undefined): CSSProperties {
  if (value === null || value === undefined || value === 0 || !Number.isFinite(value)) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (value > JAM_ADV_PERCENT_NEGATIVE_THRESHOLD) {
    return { backgroundColor: JAM_CELL_NEGATIVE_BG };
  }

  if (value >= JAM_ADV_PERCENT_WARNING_THRESHOLD) {
    return { backgroundColor: JAM_CELL_WARNING_BG };
  }

  return { backgroundColor: JAM_CARD_CONV_POSITIVE_BG };
}

export function getJamDrrStyle(value: number | null | undefined): CSSProperties {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  const normalizedValue = Math.max(0, Math.min(1, value / JAM_DRR_GRADIENT_MAX));

  return {
    backgroundColor:
      normalizedValue === 0
        ? JAM_CLUSTER_COVERAGE_BG
        : colorMixCss(JAM_CLUSTER_COVERAGE_BG, JAM_NEGATIVE_BG, normalizedValue),
  };
}

export function getJamAdvPotentialStyle(
  value: number | null | undefined,
  scale: NumericColumnScale,
  midpoint: number = JAM_ADV_POTENTIAL_DEFAULT_MIDPOINT,
): CSSProperties {
  if (value === null || value === undefined || value === 0 || !Number.isFinite(value)) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (
    scale.min === null ||
    scale.max === null ||
    !Number.isFinite(scale.min) ||
    !Number.isFinite(scale.max) ||
    scale.max <= scale.min
  ) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  return getMidpointScaleStyle(value, {
    minValue: scale.min,
    maxValue: scale.max,
    midpointValue: midpoint,
    colors: {
      low: JAM_NEGATIVE_BG,
      mid: JAM_WARNING_STRONG_BG,
      high: JAM_POSITIVE_SCALE_TARGET,
    },
  });
}

export function getJamPositiveMidpointStyle(
  value: number | null | undefined,
  maxValue: number,
  minValue: number = JAM_POSITIVE_MIDPOINT_DEFAULT_MIN,
  midpointRatio: number = JAM_POSITIVE_MIDPOINT_DEFAULT_RATIO,
): CSSProperties {
  if (value === null || value === undefined || value === 0 || !Number.isFinite(value)) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (!Number.isFinite(maxValue) || maxValue <= minValue) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  return getMidpointScaleStyle(value, {
    minValue,
    maxValue,
    midpointValue: minValue + (maxValue - minValue) * midpointRatio,
    colors: {
      low: JAM_CLUSTER_COVERAGE_BG,
      mid: JAM_POSITIVE_SCALE_MID,
      high: JAM_POSITIVE_SCALE_TARGET,
    },
  });
}

export function getJamCpmStyle(
  cpmApi: number | null | undefined,
  maxCpm: number | null | undefined,
): CSSProperties {
  if (!cpmApi || !maxCpm) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (cpmApi >= maxCpm) return { backgroundColor: JAM_NEGATIVE_BG };

  if (cpmApi >= maxCpm * JAM_CPM_WARNING_RATIO) {
    return { backgroundColor: JAM_WARNING_BG };
  }

  return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
}

export function getJamCpcStyle(
  cpcGeneral: number | null | undefined,
  maxCpcAdjusted: number | null | undefined,
  summaryMaxCpc: number | null | undefined,
): CSSProperties {
  if (!cpcGeneral) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (summaryMaxCpc) {
    if (cpcGeneral >= summaryMaxCpc) return { backgroundColor: JAM_NEGATIVE_BG };
  }

  if (!maxCpcAdjusted) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (cpcGeneral >= maxCpcAdjusted) return { backgroundColor: JAM_NEGATIVE_BG };

  if (cpcGeneral >= maxCpcAdjusted * JAM_CPC_WARNING_RATIO) {
    return { backgroundColor: JAM_WARNING_BG };
  }

  return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
}
