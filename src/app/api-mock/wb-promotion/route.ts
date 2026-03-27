import { getPromotionMockResponse } from '@/app/api-mock/wb-promotion/mock';

export async function GET(req: Request): Promise<Response> {
  const requestUrl = new URL(req.url);
  const workspaceId = Number(requestUrl.searchParams.get('workspaceId') ?? 0);
  return Response.json(getPromotionMockResponse(workspaceId));
}
