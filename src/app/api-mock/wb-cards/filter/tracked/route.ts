import { NextResponse } from 'next/server';
import type {
  WbCardsFilterTrackedItem,
  WbCardsFilterTrackedRequest,
  WbCardsFilterTrackedResponse,
  WbCardsFilterTrackedSkippedItem,
} from '@/api';

const trackedSummaryMock = require('./tracked.mock.json') as Pick<
  WbCardsFilterTrackedResponse,
  'summary'
>;

/**
 * nmId из этого набора в ответе PATCH попадают в `skipped` с `SKU_NOT_FOUND`
 * (имитация отсутствия карточки на стороне WB).
 * Для проверки на своих строках таблицы временно добавьте сюда реальные nmId.
 */
const MOCK_SKU_NOT_FOUND_NM_IDS = new Set<number>([
  9_999_990_01,
  9_999_990_02,
  9_999_999_99,
]);

export async function PATCH(req: Request): Promise<Response> {
  let body: WbCardsFilterTrackedRequest;

  try {
    body = (await req.json()) as WbCardsFilterTrackedRequest;
  } catch {
    return NextResponse.json({ message: 'Invalid JSON' }, { status: 400 });
  }

  const applied: WbCardsFilterTrackedItem[] = [];
  const skipped: WbCardsFilterTrackedSkippedItem[] = [];

  for (const item of body.items ?? []) {
    if (MOCK_SKU_NOT_FOUND_NM_IDS.has(item.nmId)) {
      skipped.push({
        sid: item.sid,
        nmId: item.nmId,
        reason: 'SKU_NOT_FOUND',
      });
    } else {
      applied.push({
        sid: item.sid,
        nmId: item.nmId,
        isActive: item.isActive,
      });
    }
  }

  const response: WbCardsFilterTrackedResponse = {
    applied,
    skipped,
    summary: trackedSummaryMock.summary,
  };

  return NextResponse.json(response);
}
