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

export function mergeExternalCostRowById(
  rows: ExternalCostRow[],
  rowId: string,
  patch: Partial<ExternalCostRow>,
): ExternalCostRow[] {
  const targetRowId = String(rowId);

  return rows.map((row) => (String(row.id) === targetRowId ? { ...row, ...patch } : row));
}
