import { formatLocalDate } from '@/shared/utils/dateUtils';
import {
  clampDateToRange,
  detectPresetByDates,
  resolvePresetRange,
  type JamPreset,
} from './datePresets';

const toIso = (date: Date) => formatLocalDate(date);

describe('datePresets', () => {
  describe('clampDateToRange', () => {
    it('clamps dates below min and above max', () => {
      const min = new Date(2026, 3, 10);
      const max = new Date(2026, 3, 20);

      expect(toIso(clampDateToRange(new Date(2026, 3, 1), min, max))).toBe('2026-04-10');
      expect(toIso(clampDateToRange(new Date(2026, 3, 25), min, max))).toBe('2026-04-20');
    });

    it('keeps dates already inside range', () => {
      const min = new Date(2026, 3, 10);
      const max = new Date(2026, 3, 20);

      expect(toIso(clampDateToRange(new Date(2026, 3, 15), min, max))).toBe('2026-04-15');
    });
  });

  describe('resolvePresetRange', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2026, 3, 24, 12, 0, 0));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('resolves yesterday as a single previous day', () => {
      const min = new Date(2026, 3, 1);
      const max = new Date(2026, 3, 30);

      const range = resolvePresetRange('yesterday', min, max);

      expect(toIso(range.from)).toBe('2026-04-23');
      expect(toIso(range.to)).toBe('2026-04-23');
    });

    it('clamps yesterday when previous day is outside the allowed range', () => {
      const min = new Date(2026, 3, 22);
      const max = new Date(2026, 3, 22);

      const range = resolvePresetRange('yesterday', min, max);

      expect(toIso(range.from)).toBe('2026-04-22');
      expect(toIso(range.to)).toBe('2026-04-22');
    });

    it.each([
      ['week', '2026-04-18', '2026-04-24'],
      ['30d', '2026-03-26', '2026-04-24'],
      ['90d', '2026-01-25', '2026-04-24'],
    ] satisfies [JamPreset, string, string][])(
      'resolves %s preset using current local day',
      (preset, expectedFrom, expectedTo) => {
        const min = new Date(2026, 0, 1);
        const max = new Date(2026, 3, 30);

        const range = resolvePresetRange(preset, min, max);

        expect(toIso(range.from)).toBe(expectedFrom);
        expect(toIso(range.to)).toBe(expectedTo);
      },
    );

    it('clamps multi-day presets by min and max boundaries', () => {
      const weekRange = resolvePresetRange('week', new Date(2026, 3, 20), new Date(2026, 3, 24));

      expect(toIso(weekRange.from)).toBe('2026-04-20');
      expect(toIso(weekRange.to)).toBe('2026-04-24');

      const ninetyDayRange = resolvePresetRange('90d', new Date(2026, 0, 1), new Date(2026, 2, 1));

      expect(toIso(ninetyDayRange.from)).toBe('2026-01-01');
      expect(toIso(ninetyDayRange.to)).toBe('2026-03-01');
    });
  });

  describe('detectPresetByDates', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2026, 3, 24, 12, 0, 0));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('returns null when required dates are missing', () => {
      const min = new Date(2026, 0, 1);
      const max = new Date(2026, 3, 30);

      expect(detectPresetByDates(null, max, min, max)).toBeNull();
      expect(detectPresetByDates(min, null, min, max)).toBeNull();
      expect(detectPresetByDates(min, max, null, max)).toBeNull();
      expect(detectPresetByDates(min, max, min, undefined)).toBeNull();
    });

    it('detects a preset when dates match one of the resolved ranges', () => {
      const min = new Date(2026, 0, 1);
      const max = new Date(2026, 3, 30);
      const range = resolvePresetRange('week', min, max);

      expect(detectPresetByDates(range.from, range.to, min, max)).toBe('week');
    });

    it('returns null for custom ranges that do not match a preset', () => {
      const min = new Date(2026, 0, 1);
      const max = new Date(2026, 3, 30);

      expect(
        detectPresetByDates(new Date(2026, 3, 19), new Date(2026, 3, 24), min, max),
      ).toBeNull();
    });
  });
});
