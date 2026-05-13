type PlanningPeriod = {
  month: number;
  year: number;
};

const STORAGE_KEY_PREFIX = 'monthlyPlanning.period';

function getStorageKey(workspaceId: number) {
  return `${STORAGE_KEY_PREFIX}.${workspaceId}`;
}

function isPlanningPeriod(value: unknown): value is PlanningPeriod {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;

  if (!('month' in value && 'year' in value)) return false;

  const { month, year } = value;

  const isValidMonth =
    typeof month === 'number' && Number.isInteger(month) && month >= 1 && month <= 12;
  const isValidYear = typeof year === 'number' && Number.isInteger(year) && year > 0;

  return isValidMonth && isValidYear;
}

export function loadPlanningPeriod(workspaceId: number) {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(getStorageKey(workspaceId));

    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);

    return isPlanningPeriod(parsed) ? parsed : null;
  } catch (err) {
    console.warn(
      `Failed to read planning period from localStorage (${getStorageKey(workspaceId)})`,
      err,
    );

    return null;
  }
}

export function savePlanningPeriod(workspaceId: number, period: PlanningPeriod): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(getStorageKey(workspaceId), JSON.stringify(period));
  } catch {
    console.warn('Failed to save planning period to localStorage');
  }
}
