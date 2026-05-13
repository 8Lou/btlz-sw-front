import { API_URL } from './config';
import { apiJson } from './client';
import type { CreatePromotionByDateNmIdItem } from './model';

export async function getPromotionData<T>(workspaceId: number): Promise<T> {
  const url = new URL(`${API_URL}/wb-promotion`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<T>(url.toString(), {
    method: 'GET',
  });
}

export async function createPromotionBySrid<T>(
  workspaceId: number,
  srid: string,
  sid: string,
  data?: {
    promosCosts?: number;
    comment?: string;
    contractor?: string;
    review?: boolean;
    cashback?: boolean;
  },
): Promise<T> {
  interface RequestBody {
    srid: string;
    sid: string;
    promosCosts?: number;
    comment?: string;
    contractor?: string;
    review?: boolean;
    cashback?: boolean;
  }

  const body: RequestBody = { srid, sid };

  if (data) {
    if (data.promosCosts !== undefined) body.promosCosts = data.promosCosts;

    if (data.comment !== undefined) body.comment = data.comment;

    if (data.contractor !== undefined) body.contractor = data.contractor;

    if (data.review !== undefined) body.review = data.review;

    if (data.cashback !== undefined) body.cashback = data.cashback;
  }

  const url = new URL(`${API_URL}/wb-promotion/create-by-srid`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<T>(url.toString(), {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function createPromotionByDateNmId<T>(
  data: CreatePromotionByDateNmIdItem[],
): Promise<T> {
  return apiJson<T>(`${API_URL}/wb-promotion/create-by-date-nm-id`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deletePromotions<T>(ids: string[]): Promise<T> {
  return apiJson<T>(`${API_URL}/wb-promotion`, {
    method: 'DELETE',
    body: JSON.stringify({ ids }),
  });
}

export async function updatePromotions<T>(
  data: Array<{
    id: string;
    [key: string]: string | number | boolean | null;
  }>,
): Promise<T> {
  return apiJson<T>(`${API_URL}/wb-promotion`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}
