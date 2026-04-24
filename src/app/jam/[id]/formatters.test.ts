import type { NumericColumnScale } from '@/shared/lib/table';
import {
  getJamAdvPercentStyle,
  getJamAdvPotentialStyle,
  getJamAveragePositionStyle,
  getJamCardConvStyle,
  getJamClicksStyle,
  getJamClusterCoverageStyle,
  getJamCpcStyle,
  getJamCpmStyle,
  getJamDrrStyle,
  getJamPercentilePositiveStyle,
  getJamPositiveMidpointStyle,
  getJamViewsStyle,
} from './formatters';

const GRAY = 'var(--color-gray-100)';
const MINT_300 = 'var(--color-mint-300)';
const MINT_150 = 'var(--color-mint-150)';
const MINT_125 = 'var(--color-mint-125)';
const RED_100 = 'var(--color-red-100)';
const YELLOW_275 = 'var(--color-yellow-275)';
const YELLOW_300 = 'var(--color-yellow-300)';
const CELL_WARNING = 'var(--color-cell-warning)';
const CELL_NEGATIVE = 'var(--color-cell-negative)';

const createScale = (overrides: Partial<NumericColumnScale> = {}): NumericColumnScale => ({
  min: 10,
  max: 100,
  columnGradientScaleUpper: 50,
  ...overrides,
});

const mix = (from: string, to: string, t: number) =>
  `color-mix(in srgb, ${from} ${(1 - t) * 100}%, ${to} ${t * 100}%)`;

describe('jam formatters', () => {
  describe('getJamAveragePositionStyle', () => {
    it('returns default background for empty and low values', () => {
      expect(getJamAveragePositionStyle(null)).toEqual({ backgroundColor: GRAY });
      expect(getJamAveragePositionStyle(0)).toEqual({ backgroundColor: GRAY });
      expect(getJamAveragePositionStyle(49)).toEqual({ backgroundColor: GRAY });
    });

    it('returns warning and negative backgrounds at thresholds', () => {
      expect(getJamAveragePositionStyle(50)).toEqual({ backgroundColor: CELL_WARNING });
      expect(getJamAveragePositionStyle(101)).toEqual({ backgroundColor: CELL_NEGATIVE });
    });
  });

  describe('getJamClusterCoverageStyle', () => {
    it('returns default background for empty values and full coverage', () => {
      expect(getJamClusterCoverageStyle(undefined)).toEqual({ backgroundColor: GRAY });
      expect(getJamClusterCoverageStyle(0)).toEqual({ backgroundColor: GRAY });
      expect(getJamClusterCoverageStyle(1)).toEqual({ backgroundColor: GRAY });
      expect(getJamClusterCoverageStyle(2)).toEqual({ backgroundColor: GRAY });
    });

    it('returns a mixed background for partial coverage', () => {
      expect(getJamClusterCoverageStyle(0.25)).toEqual({
        backgroundColor: mix(RED_100, GRAY, 0.25),
      });
    });
  });

  describe('getJamViewsStyle and getJamClicksStyle', () => {
    it('returns default background for empty values or invalid maximums', () => {
      expect(getJamViewsStyle(null, 100)).toEqual({ backgroundColor: GRAY });
      expect(getJamViewsStyle(0, 100)).toEqual({ backgroundColor: GRAY });
      expect(getJamViewsStyle(25, 0)).toEqual({ backgroundColor: GRAY });
    });

    it('returns a positive gradient based on maximum value', () => {
      const expected = { backgroundColor: mix(GRAY, MINT_300, 0.5) };

      expect(getJamViewsStyle(50, 100)).toEqual(expected);
      expect(getJamClicksStyle(50, 100)).toEqual(expected);
    });
  });

  describe('getJamPercentilePositiveStyle', () => {
    it('returns default background for empty values', () => {
      expect(getJamPercentilePositiveStyle(0, createScale())).toEqual({ backgroundColor: GRAY });
      expect(getJamPercentilePositiveStyle(null, createScale())).toEqual({
        backgroundColor: GRAY,
      });
    });

    it('falls back to max-based gradient when percentile scale is invalid', () => {
      expect(getJamPercentilePositiveStyle(50, createScale({ min: null, max: 100 }))).toEqual({
        backgroundColor: mix(GRAY, MINT_300, 0.5),
      });

      expect(
        getJamPercentilePositiveStyle(50, createScale({ min: 10, columnGradientScaleUpper: 10 })),
      ).toEqual({ backgroundColor: mix(GRAY, MINT_300, 0.5) });
    });

    it('uses percentile bracket gradients when scale is valid', () => {
      expect(getJamPercentilePositiveStyle(30, createScale())).toEqual({
        backgroundColor: mix(GRAY, MINT_150, 0.5),
      });

      expect(getJamPercentilePositiveStyle(75, createScale())).toEqual({
        backgroundColor: mix(MINT_150, MINT_300, 0.5),
      });
    });
  });

  describe('getJamCardConvStyle', () => {
    it('returns default background for empty values', () => {
      expect(getJamCardConvStyle(null, 0.4, 0.5)).toEqual({ backgroundColor: GRAY });
      expect(getJamCardConvStyle(0, 0.4, 0.5)).toEqual({ backgroundColor: GRAY });
    });

    it('returns positive background when conversion beats summary with low coverage', () => {
      expect(getJamCardConvStyle(0.8, 0.7, 0.5)).toEqual({ backgroundColor: MINT_125 });
    });

    it('returns negative background when conversion is well below summary', () => {
      expect(getJamCardConvStyle(0.4, 0.7, 0.9)).toEqual({ backgroundColor: CELL_NEGATIVE });
      expect(getJamCardConvStyle(0.65, 0.8, 0.9)).toEqual({ backgroundColor: GRAY });
    });
  });

  describe('getJamAdvPercentStyle', () => {
    it('returns default background for empty or non-finite values', () => {
      expect(getJamAdvPercentStyle(null)).toEqual({ backgroundColor: GRAY });
      expect(getJamAdvPercentStyle(0)).toEqual({ backgroundColor: GRAY });
      expect(getJamAdvPercentStyle(Number.NaN)).toEqual({ backgroundColor: GRAY });
    });

    it('returns warning and negative backgrounds at thresholds', () => {
      expect(getJamAdvPercentStyle(0.6)).toEqual({ backgroundColor: CELL_WARNING });
      expect(getJamAdvPercentStyle(0.81)).toEqual({ backgroundColor: CELL_NEGATIVE });
    });

    it('returns positive background below warning threshold', () => {
      expect(getJamAdvPercentStyle(0.59)).toEqual({ backgroundColor: MINT_125 });
    });
  });

  describe('getJamDrrStyle', () => {
    it('returns default background for invalid values', () => {
      expect(getJamDrrStyle(null)).toEqual({ backgroundColor: GRAY });
      expect(getJamDrrStyle(Number.NaN)).toEqual({ backgroundColor: GRAY });
      expect(getJamDrrStyle(0)).toEqual({ backgroundColor: GRAY });
    });

    it('returns a red gradient based on drr ratio', () => {
      expect(getJamDrrStyle(0.2)).toEqual({
        backgroundColor: mix(GRAY, RED_100, 0.5),
      });
    });
  });

  describe('getJamAdvPotentialStyle', () => {
    it('returns default background for empty values and invalid scales', () => {
      expect(getJamAdvPotentialStyle(null, createScale())).toEqual({ backgroundColor: GRAY });
      expect(getJamAdvPotentialStyle(0, createScale())).toEqual({ backgroundColor: GRAY });
      expect(getJamAdvPotentialStyle(0.3, createScale({ min: null }))).toEqual({
        backgroundColor: GRAY,
      });
    });

    it('returns midpoint gradients for valid scales', () => {
      const normalizedScale = createScale({ min: 0, max: 1, columnGradientScaleUpper: null });

      expect(getJamAdvPotentialStyle(0.25, normalizedScale)).toEqual({
        backgroundColor: mix(RED_100, YELLOW_300, 0.5),
      });

      expect(getJamAdvPotentialStyle(0.75, normalizedScale)).toEqual({
        backgroundColor: mix(YELLOW_300, MINT_300, 0.5),
      });
    });
  });

  describe('getJamPositiveMidpointStyle', () => {
    it('returns default background for empty values and invalid maximums', () => {
      expect(getJamPositiveMidpointStyle(null, 5)).toEqual({ backgroundColor: GRAY });
      expect(getJamPositiveMidpointStyle(0, 5)).toEqual({ backgroundColor: GRAY });
      expect(getJamPositiveMidpointStyle(2, 1, 1)).toEqual({ backgroundColor: GRAY });
    });

    it('returns midpoint gradients for valid ranges', () => {
      expect(getJamPositiveMidpointStyle(2, 5)).toEqual({
        backgroundColor: mix(GRAY, MINT_150, 0.5),
      });

      expect(getJamPositiveMidpointStyle(4, 5)).toEqual({
        backgroundColor: mix(MINT_150, MINT_300, 0.5),
      });
    });
  });

  describe('getJamCpmStyle', () => {
    it('returns default background for empty inputs', () => {
      expect(getJamCpmStyle(null, 100)).toEqual({ backgroundColor: GRAY });
      expect(getJamCpmStyle(20, null)).toEqual({ backgroundColor: GRAY });
      expect(getJamCpmStyle(0, 100)).toEqual({ backgroundColor: GRAY });
    });

    it('returns warning and negative backgrounds at thresholds', () => {
      expect(getJamCpmStyle(70, 100)).toEqual({ backgroundColor: YELLOW_275 });
      expect(getJamCpmStyle(100, 100)).toEqual({ backgroundColor: RED_100 });
    });
  });

  describe('getJamCpcStyle', () => {
    it('returns default background for empty values and missing adjusted limit', () => {
      expect(getJamCpcStyle(null, 100, 90)).toEqual({ backgroundColor: GRAY });
      expect(getJamCpcStyle(0, 100, 90)).toEqual({ backgroundColor: GRAY });
      expect(getJamCpcStyle(60, null, null)).toEqual({ backgroundColor: GRAY });
    });

    it('prefers summary maximum cpc when it is exceeded', () => {
      expect(getJamCpcStyle(95, 100, 90)).toEqual({ backgroundColor: RED_100 });
    });

    it('returns warning and negative backgrounds using adjusted maximum cpc', () => {
      expect(getJamCpcStyle(70, 100, null)).toEqual({ backgroundColor: YELLOW_275 });
      expect(getJamCpcStyle(100, 100, null)).toEqual({ backgroundColor: RED_100 });
      expect(getJamCpcStyle(50, 100, null)).toEqual({ backgroundColor: GRAY });
    });
  });
});
