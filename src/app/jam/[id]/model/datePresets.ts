import { clamp, startOfDay, subDays } from 'date-fns';
import { formatLocalDate } from '@/shared/utils/dateUtils';

export const JAM_PRESETS = ['yesterday', 'week', '30d', '90d'] as const;
export type JamPreset = (typeof JAM_PRESETS)[number];
const PRESET_DAYS_BACK: Record<JamPreset, number> = {
  yesterday: 0,
  week: 6,
  '30d': 29,
  '90d': 89,
};

export function clampDateToRange(date: Date, min: Date, max: Date): Date {
  return clamp(date, { start: min, end: max });
}

export function resolvePresetRange(
  preset: JamPreset,
  min: Date,
  max: Date,
): { from: Date; to: Date } {
  const localToday = startOfDay(new Date());

  if (preset === 'yesterday') {
    const day = subDays(localToday, 1);
    const clamped = clampDateToRange(day, min, max);

    return { from: clamped, to: clamped };
  }

  const to = clampDateToRange(localToday, min, max);

  const daysBack = PRESET_DAYS_BACK[preset];

  const from = subDays(to, daysBack);

  return {
    from: clampDateToRange(from, min, max),
    to: clampDateToRange(to, min, max),
  };
}

export function detectPresetByDates(
  from: Date | null,
  to: Date | null,
  min: Date | null | undefined,
  max: Date | null | undefined,
): JamPreset | null {
  if (!from || !to || !min || !max) return null;

  const fromIso = formatLocalDate(from);
  const toIso = formatLocalDate(to);

  for (const preset of JAM_PRESETS) {
    const range = resolvePresetRange(preset, min, max);

    if (formatLocalDate(range.from) === fromIso && formatLocalDate(range.to) === toIso) {
      return preset;
    }
  }

  return null;
}
