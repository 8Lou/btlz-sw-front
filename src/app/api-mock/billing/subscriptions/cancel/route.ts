import { parseISO } from 'date-fns';

import { assertMockEnabled, jsonError, jsonOk } from '@/app/api-mock/billing/_lib/guard';
import { getBillingState, setBillingState } from '@/app/api-mock/billing/_state/store';
import { CANCEL_REASON_VALUES, type CancelReason } from '@/entities/billing-subscription';

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isCancelReason(v: string): v is CancelReason {
  return (CANCEL_REASON_VALUES as readonly string[]).includes(v);
}

function parseCancelBody(body: unknown): { cabinet_id: string; reason: CancelReason; comment?: string } | null {
  if (!isRecord(body)) return null;

  const cabinet_id = body.cabinet_id;
  const reasonRaw = body.reason;
  const commentRaw = body.comment;

  if (typeof cabinet_id !== 'string' || cabinet_id === '') return null;

  if (typeof reasonRaw !== 'string' || !isCancelReason(reasonRaw)) return null;

  if (commentRaw === undefined) return { cabinet_id, reason: reasonRaw };

  if (typeof commentRaw !== 'string') return null;

  return { cabinet_id, reason: reasonRaw, comment: commentRaw };
}

export async function POST(req: Request): Promise<Response> {
  assertMockEnabled();

  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return jsonError(400, 'Некорректное тело запроса');
  }

  const parsed = parseCancelBody(body);

  if (!parsed) {
    return jsonError(400, 'Некорректные данные отмены');
  }

  if (parsed.reason === 'other' && (!parsed.comment || parsed.comment.trim() === '')) {
    return jsonError(400, 'Укажите комментарий');
  }

  const state = getBillingState();
  const nowMs = Date.now();
  const sub = state.subscriptions.find(
    (s) =>
      s.cabinet_id === parsed.cabinet_id &&
      s.workspace_id === state.workspace.id &&
      s.status === 'active',
  );

  if (!sub) {
    return jsonError(404, 'Подписка не найдена');
  }

  if (!sub.recurrent_enabled || sub.cancelled_at) {
    return jsonError(409, 'Подписка не может быть отменена');
  }

  if (parseISO(sub.expires_at).getTime() <= nowMs) {
    return jsonError(409, 'Подписка уже истекла');
  }

  const nowIso = new Date().toISOString();
  const commentTrimmed = parsed.comment?.trim();
  const cancellationReason =
    parsed.reason === 'other' && commentTrimmed ? `${parsed.reason}:${commentTrimmed}` : parsed.reason;

  const next = state.subscriptions.map((row) =>
    row.id === sub.id
      ? {
          ...row,
          cancelled_at: nowIso,
          recurrent_enabled: false,
          recurrent_card_id: null,
          cancellation_reason: cancellationReason,
        }
      : row,
  );

  setBillingState({ subscriptions: next });

  return jsonOk({ ok: true });
}
