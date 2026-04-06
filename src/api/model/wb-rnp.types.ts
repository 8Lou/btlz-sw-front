import type { BuyoutType, CheckType, DrrType } from '@/app/rnp/types';

export interface WbRnpFilter {
  type: 'category' | 'brand' | 'tag' | 'splice' | 'abc';
  values: string[];
}

export interface WbRnpFilterType {
  buyoutType?: BuyoutType;
  drrType?: DrrType;
  checkType?: CheckType;
}

export interface GetWbRnpCommonPayload extends WbRnpFilterType {
  filters?: WbRnpFilter[];
  month: number;
  year?: number;
}

export interface GetWbRnpCommonQuery {
  workspaceId: number;
  sid: string;
  noCache?: boolean;
}

export interface GetWbRnpCardsQuery {
  workspaceId: number;
  sid: string;
  page?: number;
  limit?: number;
}

export interface GetWbRnpCardsPayload {
  filters?: WbRnpFilter[];
  month: number;
  year?: number;
  sort: string;
  buyoutType?: string;
  drrType?: string;
  checkType?: string;
}
