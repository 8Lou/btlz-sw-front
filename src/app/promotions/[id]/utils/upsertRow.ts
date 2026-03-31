import type { UpdateWbPromotionRequestDto } from '@/app/promotions/[id]/types';
import type { PromotionRow } from '@/app/promotions/[id]/types';

export function buildPromotionUpdatePayload(
  updates: Partial<PromotionRow>,
): UpdateWbPromotionRequestDto {
  const payload: UpdateWbPromotionRequestDto = {};

  if (Object.prototype.hasOwnProperty.call(updates, 'date')) {
    payload.date = updates.date ?? undefined;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'promosType')) {
    payload.promosType = updates.promosType ?? undefined;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'promoProductCost')) {
    payload.promoProductCost = updates.promoProductCost ?? undefined;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'promoBuyoutCost')) {
    payload.promoBuyoutCost = updates.promoBuyoutCost ?? undefined;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'comment')) {
    payload.comment = updates.comment ?? undefined;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'contractor')) {
    payload.contractor = updates.contractor ?? undefined;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'review')) {
    payload.review = updates.review ?? undefined;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'cashback')) {
    payload.cashback = updates.cashback ?? undefined;
  }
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
