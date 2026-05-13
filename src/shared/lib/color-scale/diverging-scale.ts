import { interpolateHexColor } from './interpolate';

export interface DivergingScaleOptions {
  midColor: string;
  lowColor: string;
  highColor: string;
}

export function getDivergingColor(
  value: number | null | undefined,
  min: number,
  max: number,
  options: DivergingScaleOptions,
): string | null {
  if (value == null || !Number.isFinite(value)) return null;

  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) {
    return options.midColor;
  }

  const mid = (min + max) / 2;

  if (value === mid) return options.midColor;

  if (value > mid) {
    const t = (value - mid) / (max - mid || 1);

    return interpolateHexColor(options.midColor, options.highColor, t);
  }

  const t = (mid - value) / (mid - min || 1);

  return interpolateHexColor(options.midColor, options.lowColor, t);
}
