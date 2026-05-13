import type { CreateWbPromotionRequestDto } from '@/app/promotions/[id]/types';
import {
  getCreatedPromotionMockResponse,
  getPromotionMockResponse,
} from '@/app/api-mock/wb-promotion/mock';

export async function GET(req: Request): Promise<Response> {
  const requestUrl = new URL(req.url);
  const workspaceId = Number(requestUrl.searchParams.get('workspaceId') ?? 0);

  return Response.json(getPromotionMockResponse(workspaceId));
}

export async function POST(req: Request): Promise<Response> {
  const requestUrl = new URL(req.url);
  const workspaceId = Number(requestUrl.searchParams.get('workspaceId') ?? 0);
  const payload = (await req.json().catch(() => ({}))) as CreateWbPromotionRequestDto;

  return Response.json(getCreatedPromotionMockResponse(workspaceId, payload));
}
