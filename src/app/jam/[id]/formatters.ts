import { colorMixCss } from '@/shared/lib/color-scale/colorMixCss';
import { type NumericColumnScale, getPercentileBracketBackgroundStyle } from '@/shared/lib/table';
import { type CSSProperties } from 'react';

const JAM_CLUSTER_COVERAGE_BG = 'var(--color-gray-100)';
const JAM_POSITIVE_SCALE_TARGET = 'var(--color-mint-300)';
const JAM_POSITIVE_SCALE_MID = 'var(--color-mint-150)';
const JAM_CARD_CONV_POSITIVE_BG = 'var(--color-mint-125)';

const JAM_AVERAGE_POSITION_BG = {
  default: JAM_CLUSTER_COVERAGE_BG,
  warning: 'var(--color-cell-warning)',
  negative: 'var(--color-cell-negative)',
} as const;

export function getJamAveragePositionStyle(value: number | null | undefined): CSSProperties {
  if (!value) return { backgroundColor: JAM_AVERAGE_POSITION_BG.default };
  if (value > 100) return { backgroundColor: JAM_AVERAGE_POSITION_BG.negative };
  if (value >= 50) return { backgroundColor: JAM_AVERAGE_POSITION_BG.warning };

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
        : colorMixCss('var(--color-red-100)', JAM_CLUSTER_COVERAGE_BG, normalizedValue),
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
  secondRowValue: number | null | undefined,
): CSSProperties {
  if (value === null || value === undefined || value === 0) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (value > (secondRowValue ?? 0)) {
    return { backgroundColor: JAM_CARD_CONV_POSITIVE_BG };
  }

  if (value < (secondRowValue ?? 0) * 0.5) {
    return { backgroundColor: 'var(--color-cell-negative)' };
  }

  return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
}

export function getJamAdvPercentStyle(value: number | null | undefined): CSSProperties {
  if (value === null || value === undefined || value === 0 || !Number.isFinite(value)) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (value > 0.8) return { backgroundColor: 'var(--color-cell-negative)' };
  if (value >= 0.6) return { backgroundColor: 'var(--color-cell-warning)' };
  return { backgroundColor: JAM_CARD_CONV_POSITIVE_BG };
}

export function getJamDrrStyle(
  value: number | null | undefined,
  scale: NumericColumnScale,
): CSSProperties {
  if (value === null || value === undefined || !Number.isFinite(value)) {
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

  const normalizedValue = Math.max(0, Math.min(1, (value - scale.min) / (scale.max - scale.min)));

  return {
    backgroundColor:
      normalizedValue === 0
        ? JAM_CLUSTER_COVERAGE_BG
        : colorMixCss(JAM_CLUSTER_COVERAGE_BG, 'var(--color-red-100)', normalizedValue),
  };
}

export function getJamCpmStyle(
  cpmApi: number | null | undefined,
  maxCpm: number | null | undefined,
): CSSProperties {
  if (!cpmApi || !maxCpm) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (cpmApi >= maxCpm) return { backgroundColor: 'var(--color-red-100)' };
  if (cpmApi >= maxCpm * 0.7) return { backgroundColor: 'var(--color-yellow-275)' };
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
    if (cpcGeneral >= summaryMaxCpc) return { backgroundColor: 'var(--color-red-100)' };
  }

  if (!maxCpcAdjusted) {
    return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
  }

  if (cpcGeneral >= maxCpcAdjusted) return { backgroundColor: 'var(--color-red-100)' };
  if (cpcGeneral >= maxCpcAdjusted * 0.7) return { backgroundColor: 'var(--color-yellow-275)' };
  return { backgroundColor: JAM_CLUSTER_COVERAGE_BG };
}
