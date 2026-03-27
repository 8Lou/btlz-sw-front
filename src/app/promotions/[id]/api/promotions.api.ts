import {
  PromotionData,
  UpdateWbPromotionRequestDto,
  UpdateWbPromotionResponseDto,
} from '@/app/promotions/[id]/types';
import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';

// TODO: когда бэкенд /wb-promotion будет доступен переключить USE_PROMOTIONS_MOCK на false
export const USE_PROMOTIONS_MOCK = true;

const PROMOTIONS_API_URL = USE_PROMOTIONS_MOCK
  ? typeof window !== 'undefined'
    ? `${window.origin}/api-mock`
    : '/api-mock'
  : API_URL;

export async function getPromotions(workspaceId: number): Promise<PromotionData> {
  const url = new URL(`${PROMOTIONS_API_URL}/wb-promotion`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: getAuthHeaders(false),
  });

  return handleResponse<PromotionData>(res);
}

export async function updatePromotion(
  id: string,
  workspaceId: number,
  payload: UpdateWbPromotionRequestDto,
): Promise<UpdateWbPromotionResponseDto> {
  const url = new URL(`${PROMOTIONS_API_URL}/wb-promotion/${id}`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  const res = await fetch(url.toString(), {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  return handleResponse<UpdateWbPromotionResponseDto>(res);
}
