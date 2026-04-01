import type {
  CreateWbPromotionRequestDto,
  PromotionRow,
  UpdateWbPromotionRequestDto,
} from '@/app/promotions/[id]/types';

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

const hasNumber = (value: number | null | undefined): value is number =>
  typeof value === 'number' && !Number.isNaN(value);

export const parseNumberOrNull = (value: string): number | undefined => {
  const sanitized = value.replace(/\D/g, '');
  if (!sanitized) return undefined;
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? undefined : parsed;
};

export function buildPromotionCreatePayload(
  draftRow: PromotionRow,
): CreateWbPromotionRequestDto | null {
  const srid = String(draftRow.srid ?? '').trim();

  if (!hasNumber(draftRow.promosType)) return null;
  if (!hasNumber(draftRow.promoProductCost) || !hasNumber(draftRow.promoBuyoutCost)) return null;

  const common = {
    promosType: draftRow.promosType,
    promoProductCost: draftRow.promoProductCost,
    promoBuyoutCost: draftRow.promoBuyoutCost,
    comment: draftRow.comment ?? undefined,
    contractor: draftRow.contractor ?? undefined,
    review: Boolean(draftRow.review),
    cashback: Boolean(draftRow.cashback),
  };

  if (srid) {
    return {
      ...common,
      srid,
    };
  }

  if (!draftRow.date || !hasNumber(draftRow.nmId)) return null;
  if (!hasNumber(draftRow.count) || !hasNumber(draftRow.priceWithSpp)) return null;

  return {
    ...common,
    date: draftRow.date,
    nmId: draftRow.nmId,
    count: draftRow.count,
    priceWithSpp: draftRow.priceWithSpp,
  };
}

export function isPromotionDraftValid(draftRow: PromotionRow | null): boolean {
  if (!draftRow) return false;
  return !!buildPromotionCreatePayload(draftRow);
}

export function mergePromotionRowById(
  rows: PromotionRow[],
  rowId: string,
  patch: Partial<PromotionRow>,
): PromotionRow[] {
  const targetRowId = String(rowId);
  return rows.map((row) => (String(row.id) === targetRowId ? { ...row, ...patch } : row));
}
