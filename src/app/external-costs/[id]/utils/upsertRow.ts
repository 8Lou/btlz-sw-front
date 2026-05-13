import type { ExternalCostUpdatePayload } from '@/app/external-costs/[id]/api/externalCosts.api';
import type { ExternalCostRow } from '@/app/external-costs/[id]/types';

export function buildExternalCostUpdatePayload(
  updates: Partial<ExternalCostRow>,
): ExternalCostUpdatePayload {
  const payload: ExternalCostUpdatePayload = {};

  if (Object.prototype.hasOwnProperty.call(updates, 'source')) payload.source = updates.source;

  if (Object.prototype.hasOwnProperty.call(updates, 'dateIntegration'))
    payload.dateIntegration = updates.dateIntegration;

  if (Object.prototype.hasOwnProperty.call(updates, 'dateEnd')) payload.dateEnd = updates.dateEnd;

  if (Object.prototype.hasOwnProperty.call(updates, 'costs')) payload.costs = updates.costs;

  if (Object.prototype.hasOwnProperty.call(updates, 'comment')) payload.comment = updates.comment;

  return payload;
}

type ExternalCostDraftRequiredFields = keyof Pick<
  ExternalCostRow,
  'nmId' | 'source' | 'dateIntegration' | 'dateEnd' | 'costs'
>;

export type ExternalCostDraftErrors = Record<ExternalCostDraftRequiredFields, boolean>;

const hasNumber = (value: number | null | undefined): value is number =>
  typeof value === 'number' && !Number.isNaN(value);

export function isExternalCostDraftValid(draftRow: ExternalCostRow | null): boolean {
  if (!draftRow) return false;

  const hasValidDateRange =
    !draftRow.dateIntegration || !draftRow.dateEnd || draftRow.dateEnd >= draftRow.dateIntegration;

  return (
    hasNumber(draftRow.nmId) &&
    Boolean(draftRow.source?.trim()) &&
    Boolean(draftRow.dateIntegration) &&
    Boolean(draftRow.dateEnd) &&
    hasValidDateRange &&
    hasNumber(draftRow.costs)
  );
}

export function getExternalCostDraftErrors(
  draftRow: ExternalCostRow | null,
  showRequiredHints: boolean,
): ExternalCostDraftErrors {
  return {
    nmId: showRequiredHints && !hasNumber(draftRow?.nmId),
    source: showRequiredHints && !Boolean(draftRow?.source?.trim()),
    dateIntegration: showRequiredHints && !Boolean(draftRow?.dateIntegration),
    dateEnd: showRequiredHints && !Boolean(draftRow?.dateEnd),
    costs: showRequiredHints && !hasNumber(draftRow?.costs),
  };
}

export function mergeExternalCostRowById(
  rows: ExternalCostRow[],
  rowId: string,
  patch: Partial<ExternalCostRow>,
): ExternalCostRow[] {
  const targetRowId = String(rowId);

  return rows.map((row) => (String(row.id) === targetRowId ? { ...row, ...patch } : row));
}
