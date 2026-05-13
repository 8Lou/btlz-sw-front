export function coercePlanningNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;

  if (typeof value === 'number' && Number.isFinite(value)) return value;

  if (typeof value === 'string') {
    const trimmedValue = value.trim();

    if (trimmedValue === '') return null;

    const numberValue = Number(trimmedValue.replace(',', '.'));

    return Number.isFinite(numberValue) ? numberValue : null;
  }

  return null;
}
