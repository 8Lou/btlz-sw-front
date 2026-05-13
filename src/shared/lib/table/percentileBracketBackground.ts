import type { CSSProperties } from 'react';
import { colorMixCss } from '@/shared/lib/color-scale';

export interface PercentileBracketBackgroundColors {
  low: string;
  mid: string;
  high: string;
}

const DEFAULT_BRACKET_GRADIENT_COLORS: PercentileBracketBackgroundColors = {
  low: 'var(--color-mint-300)',
  mid: 'var(--color-yellow-300)',
  high: 'var(--color-red-100)',
};

export interface PercentileBracketBackgroundParams {
  raw: unknown;
  columnValueMin: number | null;
  columnValueMax: number | null;
  columnGradientScaleUpper: number | null;
  colors?: Partial<PercentileBracketBackgroundColors>;
}

/**
 * Фон ячейки: два сегмента min→P и P→max через `color-mix` (как в конверсиях «Сумма/Цена»).
 * Подходит для условного форматирования с опорой на перцентиль по колонке.
 */
export function getPercentileBracketBackgroundStyle(
  params: PercentileBracketBackgroundParams,
): CSSProperties | undefined {
  const { raw, columnValueMin, columnValueMax, columnGradientScaleUpper } = params;

  if (typeof raw !== 'number' || !Number.isFinite(raw)) return undefined;

  const min = columnValueMin;
  const p = columnGradientScaleUpper;
  const max = columnValueMax;

  if (min == null || p == null || !Number.isFinite(p)) return undefined;

  const resolvedGradientColors = {
    ...DEFAULT_BRACKET_GRADIENT_COLORS,
    ...params.colors,
  };

  if (p <= min) {
    return { backgroundColor: resolvedGradientColors.mid };
  }

  if (raw <= p) {
    const mixLowToMid = Math.min(1, Math.max(0, (raw - min) / (p - min)));

    return {
      backgroundColor: colorMixCss(
        resolvedGradientColors.low,
        resolvedGradientColors.mid,
        mixLowToMid,
      ),
    };
  }

  if (max == null || !Number.isFinite(max) || max <= p) {
    return { backgroundColor: resolvedGradientColors.high };
  }

  const mixMidToHigh = Math.min(1, Math.max(0, (raw - p) / (max - p)));

  return {
    backgroundColor: colorMixCss(
      resolvedGradientColors.mid,
      resolvedGradientColors.high,
      mixMidToHigh,
    ),
  };
}
