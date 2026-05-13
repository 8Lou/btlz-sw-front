import { API_URL } from '@/api/api';
import { USE_WB_PLAN_MONTH_MOCK } from '../mock';

export async function POST(req: Request): Promise<Response> {
  if (USE_WB_PLAN_MONTH_MOCK) {
    // Имитация успешного сохранения без запроса к реальному бэкенду
    return new Response(null, { status: 200 });
  }

  const requestUrl = new URL(req.url);
  const workspaceId = requestUrl.searchParams.get('workspaceId');
  const body = await req.text();

  const backendUrl = new URL(`${API_URL}/wb-plan-month/upsert-many`);

  if (workspaceId) {
    backendUrl.searchParams.set('workspaceId', workspaceId);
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
