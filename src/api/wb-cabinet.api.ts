import { API_URL } from './config';
import { apiJson } from './client';
import { MarketplaceToken } from './model/wb-cabinet.types';

export async function addWbCabinetToken<T>(
  token: string,
  workspaceId: string | number,
  marketplace: MarketplaceToken = 'Wildberries',
): Promise<T> {
  return apiJson<T>(`${API_URL}/wb-cabinet/workspaces/${workspaceId}/add-token`, {
    method: 'POST',
    body: JSON.stringify({ token, marketplace }),
  });
}

export async function initializeWbCabinetToken<T>(
  token: string,
  options?: {
    workspaceName?: string;
    marketplace?: MarketplaceToken;
  },
): Promise<T> {
  const body: { token: string; workspaceName?: string; marketplace: MarketplaceToken } = {
    token,
    marketplace: options?.marketplace || 'Wildberries',
  };

  if (options?.workspaceName) {
    body.workspaceName = options.workspaceName;
  }

  return apiJson<T>(`${API_URL}/wb-cabinet/initialize-token`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function deleteWbCabinetToken<T>(
  sid: string,
  workspaceId: string | number | Array<string> | Array<number>,
): Promise<T> {
  return apiJson<T>(`${API_URL}/wb-cabinet/${sid}/token`, {
    method: 'DELETE',
    body: JSON.stringify({ workspaceId }),
  });
}
