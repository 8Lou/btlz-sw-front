import type { UpdateWbPromotionRequestDto } from '@/app/promotions/[id]/types';
import type { PromotionRow } from '@/app/promotions/[id]/types';

export function buildPromotionUpdatePayload(
  updates: Partial<PromotionRow>,
): UpdateWbPromotionRequestDto {
  const payload: UpdateWbPromotionRequestDto = {};

  if (Object.prototype.hasOwnProperty.call(updates, 'count')) {
    payload.count = updates.count ?? undefined;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'priceWithSpp')) {
    payload.priceWithSpp = updates.priceWithSpp ?? undefined;
  }

  return payload;
}

export function mergePromotionRowById(
  rows: PromotionRow[],
  rowId: string,
  patch: Partial<PromotionRow>,
): PromotionRow[] {
  const targetRowId = String(rowId);
  return rows.map((row) => (String(row.id) === targetRowId ? { ...row, ...patch } : row));
}
