import type { CSSProperties } from 'react';
import { getFlatRateClicksSearchAutoColor } from '@/app/checklist/[id]/blocks/advertising-block/config';
import type {
  ConversionFormatContext,
  ConversionFormatRule,
} from '@/app/checklist/[id]/blocks/conversions-block/conversionTypes';
import { getPercentileBracketBackgroundStyle } from '@/shared/lib/table';
import { COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';

const conversionQtyGradientByRatio = COLOR_SCALES.checklist([0, 1]);
const conversionSumGradientByRatio = COLOR_SCALES.conversionsSumGradient();
const conversionCardCrGradientByRatio = COLOR_SCALES.conversionsCardCrGradient();
const conversionNegativeQtyGradientByRatio = COLOR_SCALES.checklistNegative([0, 1]);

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

function isConversionGradientSkippedValue(raw: unknown): boolean {
  return typeof raw === 'number' && Number.isFinite(raw) && raw === 0;
}

export const CONVERSION_RULES_QTY_COUNT: ConversionFormatRule[] = [
  {
    when: ({ raw, gradientRatio }) => {
      if (isConversionGradientSkippedValue(raw)) return false;

      return gradientRatio != null || (typeof raw === 'number' && Number.isFinite(raw));
    },
    getStyle: conversionQtyCountGradientStyle,
  },
];

export function conversionNegativeQtyGradientStyle(
  ctx: ConversionFormatContext,
): CSSProperties | undefined {
  if (ctx.gradientRatio != null) {
    return {
      backgroundColor: conversionNegativeQtyGradientByRatio(ctx.gradientRatio),
    };
  }

  const raw = ctx.raw;
  const value = typeof raw === 'number' && Number.isFinite(raw) ? raw : null;

  if (value == null) return undefined;

  const { columnValueMin, columnValueMax } = ctx;

  if (columnValueMin != null && columnValueMax != null && columnValueMax > columnValueMin) {
    const normalizedInColumnRange = Math.min(
      1,
      Math.max(0, (value - columnValueMin) / (columnValueMax - columnValueMin)),
    );

    return { backgroundColor: conversionNegativeQtyGradientByRatio(normalizedInColumnRange) };
  }

  return undefined;
}

export const CONVERSION_RULES_QTY_COUNT_NEGATIVE: ConversionFormatRule[] = [
  {
    when: ({ raw, gradientRatio }) => {
      if (isConversionGradientSkippedValue(raw)) return false;

      return gradientRatio != null || (typeof raw === 'number' && Number.isFinite(raw));
    },
    getStyle: conversionNegativeQtyGradientStyle,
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
    when: ({ raw, gradientRatio }) => {
      if (isConversionGradientSkippedValue(raw)) return false;

      return gradientRatio != null || (typeof raw === 'number' && Number.isFinite(raw));
    },
    getStyle: conversionSumPercentile70GradientStyle,
  },
];

export const CONVERSION_RULES_PERCENT_GTE_02: ConversionFormatRule[] = [
  {
    when: ({ raw }) => typeof raw === 'number' && Number.isFinite(raw) && raw >= 0.2,
    cellClassName: '!bg-sky-50',
  },
];

export function conversionCardCrGradientStyle(
  ctx: ConversionFormatContext,
): CSSProperties | undefined {
  if (ctx.gradientRatio != null) {
    return {
      backgroundColor: conversionCardCrGradientByRatio(ctx.gradientRatio),
    };
  }

  const raw = ctx.raw;
  const value = typeof raw === 'number' && Number.isFinite(raw) ? raw : null;

  if (value == null) return undefined;

  const { columnValueMin, columnValueMax } = ctx;

  if (columnValueMin != null && columnValueMax != null && columnValueMax > columnValueMin) {
    const normalizedInColumnRange = Math.min(
      1,
      Math.max(0, (value - columnValueMin) / (columnValueMax - columnValueMin)),
    );

    return { backgroundColor: conversionCardCrGradientByRatio(normalizedInColumnRange) };
  }

  return undefined;
}

export const CONVERSION_RULES_CARD_CR_GRADIENT: ConversionFormatRule[] = [
  {
    when: ({ raw, gradientRatio }) => {
      if (gradientRatio != null) return true;

      return typeof raw === 'number' && Number.isFinite(raw);
    },
    getStyle: conversionCardCrGradientStyle,
  },
];
