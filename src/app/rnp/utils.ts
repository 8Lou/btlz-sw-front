import type { RnpFiltersData } from '@/app/rnp/components';

export function isSameRequestPayload(a: RnpFiltersData | null, b: RnpFiltersData): boolean {
  if (!a) return false;

  if (a.month !== b.month || a.sort !== b.sort) return false;

  if ((a.year ?? undefined) !== (b.year ?? undefined)) return false;

  if ((a.buyoutType ?? undefined) !== (b.buyoutType ?? undefined)) return false;

  if ((a.drrType ?? undefined) !== (b.drrType ?? undefined)) return false;

  if ((a.checkType ?? undefined) !== (b.checkType ?? undefined)) return false;

  if (a.filters.length !== b.filters.length) return false;

  for (let i = 0; i < a.filters.length; i++) {
    const fa = a.filters[i];
    const fb = b.filters[i];

    if (fa.type !== fb.type || JSON.stringify(fa.values) !== JSON.stringify(fb.values)) {
      return false;
    }
  }

  return true;
}
