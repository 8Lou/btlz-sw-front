import type { BuyoutType, CheckType, DrrType } from '@/app/rnp/types';

import { API_URL } from './config';
import { apiJson } from './client';
import type {
  GetWbRnpCardsPayload,
  GetWbRnpCardsQuery,
  GetWbRnpCommonPayload,
  GetWbRnpCommonQuery,
  WbRnpFilter,
} from './model';

export async function getWbRnpOptions<T>(workspaceId: number): Promise<T> {
  const url = new URL(`${API_URL}/wb-filters/wb-rnp`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<T>(url.toString(), {
    method: 'GET',
  });
}

export async function getWbRnpCommon<T>(
  query: GetWbRnpCommonQuery,
  payload: GetWbRnpCommonPayload,
): Promise<T> {
  const { workspaceId, sid = 'all', noCache } = query;
  const { filters, month, year, buyoutType, drrType, checkType } = payload;

  const url = new URL(`${API_URL}/wb-rnp/common`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('sid', sid.toString());
  if (noCache !== undefined) {
    url.searchParams.append('noCache', noCache.toString());
  }

  const body: {
    month: number;
    year?: number;
    filters?: WbRnpFilter[];
    buyoutType?: BuyoutType;
    drrType?: DrrType;
    checkType?: CheckType;
  } = {
    month,
  };

  if (year !== undefined) {
    body.year = year;
  }
  if (filters !== undefined) {
    body.filters = filters;
  }
  if (buyoutType !== undefined) {
    body.buyoutType = buyoutType;
  }
  if (drrType !== undefined) {
    body.drrType = drrType;
  }
  if (checkType !== undefined) {
    body.checkType = checkType;
  }

  return apiJson<T>(url.toString(), {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function getWbRnpCards<T>(
  query: GetWbRnpCardsQuery,
  payload: GetWbRnpCardsPayload,
): Promise<T> {
  const { workspaceId, sid, page, limit } = query;
  const { filters, month, year, sort, buyoutType, drrType, checkType } = payload;

  const url = new URL(`${API_URL}/v2/wb-rnp/cards`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  if (sid) {
    url.searchParams.append('sid', sid.toString());
  }
  if (page !== undefined) {
    url.searchParams.append('page', page.toString());
  }
  if (limit !== undefined) {
    url.searchParams.append('limit', limit.toString());
  }

  const body: {
    month: number;
    year?: number;
    sort: string;
    filters?: WbRnpFilter[];
    buyoutType?: string;
    drrType?: string;
    checkType?: string;
  } = {
    month,
    sort,
  };

  if (year !== undefined) {
    body.year = year;
  }
  if (filters !== undefined) {
    body.filters = filters;
  }
  if (buyoutType !== undefined) {
    body.buyoutType = buyoutType;
  }
  if (drrType !== undefined) {
    body.drrType = drrType;
  }
  if (checkType !== undefined) {
    body.checkType = checkType;
  }

  return apiJson<T>(url.toString(), {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
