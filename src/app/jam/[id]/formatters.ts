import { type CSSProperties } from 'react';

const JAM_CLUSTER_COVERAGE_BG = 'var(--color-gray-100)';
const JAM_POSITIVE_SCALE_TARGET = 'var(--color-mint-300)';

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
  const redWeight = Math.round((1 - normalizedValue) * 100);

  return {
    backgroundColor:
      redWeight === 0
        ? JAM_CLUSTER_COVERAGE_BG
        : `color-mix(in srgb, var(--color-red-100) ${redWeight}%, ${JAM_CLUSTER_COVERAGE_BG})`,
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
  const greenWeight = Math.round(normalizedValue * 100);

  return {
    backgroundColor:
      greenWeight === 0
        ? JAM_CLUSTER_COVERAGE_BG
        : `color-mix(in srgb, ${JAM_POSITIVE_SCALE_TARGET} ${greenWeight}%, ${JAM_CLUSTER_COVERAGE_BG})`,
  };
}

export function getJamClicksStyle(
  value: number | null | undefined,
  maxValue: number,
): CSSProperties {
  return getJamViewsStyle(value, maxValue);
}
