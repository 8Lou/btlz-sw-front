import type { GradientValue } from '@/app/checklist/[id]/model/checklist.types';

export function unwrapChecklistNumeric(raw: unknown) {
  if (raw == null) return undefined;

  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;

  if (typeof raw === 'object' && 'value' in raw) {
    const v = (raw as GradientValue).value;

    if (typeof v === 'number' && Number.isFinite(v)) return v;
  }

  return undefined;
}

export function unwrapChecklistGradientRatio(raw: unknown): number | null {
  if (raw == null) return null;

  if (typeof raw === 'object' && 'gradientValue' in raw) {
    const g = (raw as GradientValue).gradientValue;

    if (typeof g === 'number' && Number.isFinite(g)) {
      return Math.min(1, Math.max(0, g));
    }
  }

  return null;
}
