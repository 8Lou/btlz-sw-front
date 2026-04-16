import type { CSSProperties } from 'react';
import { getFlatRateClicksSearchAutoColor } from '@/app/checklist/[id]/blocks/advertising-block/config';
import type {
  ConversionFormatContext,
  ConversionFormatRule,
} from '@/app/checklist/[id]/blocks/conversions-block/conversionTypes';
import { getPercentileBracketBackgroundStyle } from '@/shared/lib/table';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';

const conversionQtyGradientByRatio = COLOR_SCALES.conversionsQtyGradient();
const conversionSumGradientByRatio = COLOR_SCALES.conversionsSumGradient();

export function conversionQtyCountGradientStyle(
  ctx: ConversionFormatContext,
): CSSProperties | undefined {
  if (ctx.gradientRatio != null) {
    return {
      backgroundColor: conversionQtyGradientByRatio(ctx.gradientRatio),
    };
  }
  const raw = ctx.raw;
  const value = typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
  const bg = getFlatRateClicksSearchAutoColor(value, ctx.columnValueMin, ctx.columnValueMax);
  if (bg == null) return undefined;
  return { backgroundColor: bg };
}

export const CONVERSION_RULES_QTY_COUNT: ConversionFormatRule[] = [
  {
    when: ({ raw, gradientRatio }) =>
      gradientRatio != null || (typeof raw === 'number' && Number.isFinite(raw)),
    getStyle: conversionQtyCountGradientStyle,
  },
];

export function conversionSumPercentile70GradientStyle(
  ctx: ConversionFormatContext,
): CSSProperties | undefined {
  if (ctx.gradientRatio != null) {
    return { backgroundColor: conversionSumGradientByRatio(ctx.gradientRatio) };
  }
  return getPercentileBracketBackgroundStyle({
    raw: ctx.raw,
    columnValueMin: ctx.columnValueMin,
    columnValueMax: ctx.columnValueMax,
    columnGradientScaleUpper: ctx.columnGradientScaleUpper,
  });
}

export const CONVERSION_RULES_SUM_PERCENTILE_70: ConversionFormatRule[] = [
  {
    when: ({ raw, gradientRatio }) =>
      gradientRatio != null || (typeof raw === 'number' && Number.isFinite(raw)),
    getStyle: conversionSumPercentile70GradientStyle,
  },
];

export const CONVERSION_RULES_PERCENT_GTE_02: ConversionFormatRule[] = [
  {
    when: ({ raw }) => typeof raw === 'number' && Number.isFinite(raw) && raw >= 0.2,
    cellClassName: '!bg-sky-50',
  },
];
