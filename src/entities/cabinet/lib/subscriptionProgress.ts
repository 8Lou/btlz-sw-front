const HOUR_MS = 3_600_000;

export function dayWord(days: number): string {
  const n = Math.abs(days) % 100;
  const n1 = n % 10;

  if (n > 10 && n < 20) return 'дней';

  if (n1 > 1 && n1 < 5) return 'дня';

  if (n1 === 1) return 'день';

  return 'дней';
}

export function hourWord(hours: number): string {
  const n = Math.abs(hours) % 100;
  const n1 = n % 10;

  if (n > 10 && n < 20) return 'часов';

  if (n1 > 1 && n1 < 5) return 'часа';

  if (n1 === 1) return 'час';

  return 'часов';
}

export function subscriptionProgressPercent(
  durationDays: number,
  daysRemaining: number,
  isTrial: boolean,
  trialHoursLeft: number,
): number {
  if (isTrial) {
    const totalHours = durationDays * 24;

    return Math.min(100, ((totalHours - trialHoursLeft) / totalHours) * 100);
  }

  const used = durationDays - daysRemaining;

  return Math.min(100, (used / durationDays) * 100);
}

export function trialHoursUntilExpiry(expiresAtIso: string, nowMs: number): number {
  return Math.max(0, Math.floor((new Date(expiresAtIso).getTime() - nowMs) / HOUR_MS));
}
