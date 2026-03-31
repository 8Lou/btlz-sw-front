import type { UpdateWbPromotionRequestDto } from '@/app/promotions/[id]/types';
import {
  getDeletedPromotionMockResponse,
  getUpdatedPromotionMockResponse,
} from '@/app/api-mock/wb-promotion/mock';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  const requestUrl = new URL(req.url);
  const workspaceId = Number(requestUrl.searchParams.get('workspaceId') ?? 0);
  const payload = (await req.json().catch(() => ({}))) as UpdateWbPromotionRequestDto;

  return Response.json(getUpdatedPromotionMockResponse(id, workspaceId, payload));
}

export async function DELETE(): Promise<Response> {
  return Response.json(getDeletedPromotionMockResponse());
}
