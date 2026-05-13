import { NextResponse } from 'next/server';
import { API_URL } from '@/api/api';
import { USE_WB_PLAN_MONTH_MOCK, getMonthlyPlanningMockResponse } from '../mock';

export async function POST(req: Request): Promise<Response> {
  if (USE_WB_PLAN_MONTH_MOCK) {
    const body = await req.json().catch(() => ({}));
    const mock = getMonthlyPlanningMockResponse(body.isDetailedByWeeks ?? false);

    return NextResponse.json(mock);
  }

  const requestUrl = new URL(req.url);
  const workspaceId = requestUrl.searchParams.get('workspaceId');
  const page = requestUrl.searchParams.get('page');
  const limit = requestUrl.searchParams.get('limit');
  const body = await req.text();

  const backendUrl = new URL(`${API_URL}/wb-plan-month/data`);

  if (workspaceId) {
    backendUrl.searchParams.set('workspaceId', workspaceId);
  }

  if (page) {
    backendUrl.searchParams.set('page', page);
  }

  if (limit) {
    backendUrl.searchParams.set('limit', limit);
  }

  const authorization = req.headers.get('authorization');

  const backendRes = await fetch(backendUrl.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(authorization ? { Authorization: authorization } : {}),
    },
    body,
    cache: 'no-store',
  });

  const text = await backendRes.text();

  return new Response(text, {
    status: backendRes.status,
    headers: {
      'Content-Type': backendRes.headers.get('content-type') ?? 'application/json',
    },
  });
}
