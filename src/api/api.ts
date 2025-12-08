import { frontFilters, frontSort } from '@/app/unit/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function login<T>(email: string, password: string): Promise<T> {
  return fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  }).then(async (res) => {
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || 'Ошибка авторизации');
    }
    return res.json();
  });
}

export async function register<T>(email: string, name: string, password: string): Promise<T> {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, name, password }),
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;

    throw new Error(message);
  }

  return json;
}

export async function logout<T>(): Promise<T> {
  const res = await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Error ${res.status}: ${res.statusText}`);
  }

  return res.json();
}

export async function createWorkspace<T>(data: {
  name: string;
  description?: string;
  image?: File;
}): Promise<T> {
  const formData = new FormData();
  formData.append('name', data.name);
  if (data.description) {
    formData.append('description', data.description);
  }
  if (data.image) {
    formData.append('image', data.image);
  }

  const res = await fetch(`${API_URL}/workspaces`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: formData,
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;

    throw new Error(message);
  }

  return json;
}

export async function getWorkspaces<T>(): Promise<T> {
  const res = await fetch(`${API_URL}/workspaces`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;

    throw new Error(message);
  }

  return json;
}

export async function getWorkspaceByID<T>(id: string | Array<string>): Promise<T> {
  const res = await fetch(`${API_URL}/workspaces/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;

    throw new Error(message);
  }

  return json;
}

export async function updateWorkspace<T>(
  id: string | number | undefined,
  data: {
    name: string;
    description: string;
    image?: File;
  },
): Promise<T> {
  const formData = new FormData();
  formData.append('name', data.name);
  formData.append('description', data.description);
  if (data.image) {
    formData.append('image', data.image);
  }

  const res = await fetch(`${API_URL}/workspaces/${id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: formData,
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;

    throw new Error(message);
  }

  return json;
}

export async function deleteWorkspace<T>(id: string): Promise<T> {
  const res = await fetch(`${API_URL}/workspaces/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;

    throw new Error(message);
  }

  return json;
}

export async function updateWorkspaceImage<T>(id: string, image: File): Promise<T> {
  const formData = new FormData();
  formData.append('image', image);

  const res = await fetch(`${API_URL}/workspaces/${id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: formData,
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;

    throw new Error(message);
  }

  return json;
}

export async function uploadWorkspaceImage<T>(
  id: string | number | undefined,
  image: File,
): Promise<T> {
  const formData = new FormData();
  formData.append('image', image);

  const res = await fetch(`${API_URL}/workspaces/${id}/image`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: formData,
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;

    throw new Error(message);
  }

  return json;
}

export const verifyEmail = async <T>(token: string): Promise<T> => {
  const response = await fetch(`${API_URL}/auth/verify-email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Ошибка при подтверждении email');
  }

  return response.json();
};

export const requestPasswordReset = async <T>(email: string): Promise<T> => {
  const response = await fetch(`${API_URL}/auth/request-password-reset`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Ошибка при запросе восстановления пароля');
  }

  return response.json();
};

export const resetPassword = async <T>(token: string, password: string): Promise<T> => {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Ошибка при сбросе пароля');
  }

  return response.json();
};

export async function addWbCabinetToken(token: string, workspaceId: string | number | Array<string> | Array<number>, marketplace: 'Wildberries' | 'Ozon' = 'Wildberries') {
  const res = await fetch(`${API_URL}/wb-cabinet/add-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify({ token, workspaceId, marketplace }),
  });
  if (!res.ok) {
    const json = await res.json();
    throw new Error(json.message || 'Ошибка при добавлении токена');
  }
  return res.json();
}

export async function deleteWbCabinetToken(sid: string) {
  const res = await fetch(`${API_URL}/wb-cabinet/${sid}/token`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) {
    const json = await res.json();
    throw new Error(json.message || 'Ошибка при удалении токена');
  }
  return res.json();
}

export async function importUnitData(
  workspaceId: number,
  sid: string,
  date: string,
  headers: string[],
  rows: Record<string, string | number | null>[],
) {
  const res = await fetch(
    `${API_URL}/wb-unit-input/bulk?workspaceId=${workspaceId}&sid=${sid}&date=${date}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ headers, rows }),
    },
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Ошибка импорта');
  }
  return json;
}

export interface filterItem {
  label: string;
  type: string;
  values: Array<{ title: string; value: string }>;
}
export async function getFilterFields(workspaceId: number): Promise<{ filters: filterItem[] }> {
  return apiRequest(`${API_URL}/wb-filters/wb-unit?workspaceId=${workspaceId}`, 'GET');
}

export async function getUnitData<T>(
  workspaceId: number,
  sid?: string[],
  page?: number,
  nmIdCount?: number,
  filters?: frontFilters,
  sort?: frontSort,
): Promise<T> {
  let url = `${API_URL}/wb-unit?workspaceId=${workspaceId}${sid ? sid.map((id) => `&sid=${id}`) : ''}`;

  if (page && page > 0) {
    url += `&page=${page}`;
  }

  if (nmIdCount && nmIdCount > 0) {
    url += `&limit=${nmIdCount}`;
  }

  const filtersArray = [];
  if (filters?.nmId?.length) {
    filtersArray.push({ type: 'nmId', values: filters.nmId });
  }
  if (filters?.brand) {
    filtersArray.push({ type: 'tradeMark', values: [filters.brand] });
  }
  if (filters?.subjectName) {
    filtersArray.push({ type: 'category', values: [filters.subjectName] });
  }
  if (filters?.vendorCode) {
    filtersArray.push({ type: 'vendorCode', values: [filters.vendorCode] });
  }
  if (filters?.tags) {
    filtersArray.push({ type: 'tag', values: [filters.tags] });
  }
  if (filters?.gluing) {
    filtersArray.push({ type: 'splice', values: [filters.gluing] });
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify({
      filters: filtersArray || [],
      sort: sort || null,
    }),
  });
  const json = await res.json();
  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }
  return json;
}

export async function getExternalCostsData<T>(workspaceId: number): Promise<T> {
  const res = await fetch(`${API_URL}/wb-external-costs?workspaceId=${workspaceId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });
  const json = await res.json();
  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }
  return json;
}

export async function getPromotionData<T>(workspaceId: number): Promise<T> {
  const res = await fetch(`${API_URL}/wb-promotion?workspaceId=${workspaceId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    console.error('getPromotionData error:', message);
    throw new Error(message);
  }
  return json;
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

  const res = await fetch(`${API_URL}/wb-promotion/create-by-srid?workspaceId=${workspaceId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }
  return json;
}

export async function createPromotionByDateNmId<T>(
  data: Array<{
    workspaceId: string;
    sid: string;
    date: string;
    nmId: string;
    count: number;
    priceWithSpp: number;
    promosCosts: number;
    comment?: string;
    contractor?: string;
    review?: boolean;
    cashback?: boolean;
  }>,
): Promise<T> {
  const res = await fetch(`${API_URL}/wb-promotion/create-by-date-nm-id`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }
  return json;
}

export async function deletePromotions<T>(ids: string[]): Promise<T> {
  const res = await fetch(`${API_URL}/wb-promotion`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify({ ids }),
  });
  const json = await res.json();
  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }
  return json;
}

export async function updatePromotions<T>(
  data: Array<{
    id: string;
    [key: string]: string | number | boolean | null;
  }>,
): Promise<T> {
  const requestBody = JSON.stringify(data);

  const res = await fetch(`${API_URL}/wb-promotion`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: requestBody,
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    console.error('updatePromotions error:', message);
    throw new Error(message);
  }

  return json;
}

export async function importExternalCostsData(
  workspaceId: number,
  sid: string,
  date: string,
  headers: string[],
  rows: Record<string, string | number | null>[],
): Promise<{ message: string }> {
  const res = await fetch(
    `${API_URL}/wb-external-costs/bulk?workspaceId=${workspaceId}&sid=${sid}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        date,
        headers,
        rows,
      }),
    },
  );

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.message || 'Ошибка импорта данных');
  }

  return json;
}

export async function deleteExternalCost({
  workspaceId,
  sid,
  nmId,
  dateIntegration,
  source,
  costs,
  comment,
}: {
  workspaceId: number;
  sid: string;
  nmId: string | number;
  dateIntegration: string;
  source: string;
  costs: number;
  comment: string;
}): Promise<{ message: string }> {
  const res = await fetch(
    `${API_URL}/wb-external-costs/single?workspaceId=${workspaceId}&sid=${sid}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        source,
        nmId,
        dateIntegration,
        costs,
        comment,
      }),
    },
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Ошибка удаления внешней затраты');
  }
  return json;
}

export async function addExternalCost({
  workspaceId,
  sid,
  nmId,
  source,
  dateIntegration,
  dateEnd,
  costs,
  comment,
}: {
  workspaceId: number;
  sid: string;
  nmId: string | number;
  source: string;
  dateIntegration: string;
  dateEnd: string;
  costs: number;
  comment: string;
}): Promise<{ message: string }> {
  const res = await fetch(
    `${API_URL}/wb-external-costs/single?workspaceId=${workspaceId}&sid=${sid}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        nmId,
        source,
        dateIntegration,
        dateEnd,
        costs,
        comment,
      }),
    },
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Ошибка добавления внешней затраты');
  }
  return json;
}

export type DeleteUnitSingle = {
  workspaceId: number;
  sid: string;
  date: string;
  nmId: string;
};

export type DeleteUnitMany = {
  items: DeleteUnitSingle[];
};

export async function deleteUnitData<T>(body: DeleteUnitSingle | DeleteUnitMany): Promise<T> {
  const res = await fetch(`${API_URL}/wb-unit-input/single`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Ошибка удаления');
  }
  return json;
}

export type UnitInputPayload = {
  nm_id: number | string;
  sebes_rub: number | string;
  tax_type: string;
  tax: number | string;
  vat_perc: number | string;
  [key: string]: string | number | undefined;
};

export async function addUnitData(
  workspaceId: number,
  sid: string,
  date: string,
  data: UnitInputPayload,
): Promise<{ message: string }> {
  const res = await fetch(
    `${API_URL}/wb-unit-input/single?workspaceId=${workspaceId}&sid=${sid}&date=${date}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    },
  );
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Ошибка добавления товара');
  }
  return json;
}

export type PatchUnitInputPayload = {
  sid: string;
  workspaceId: number;
  date: string;
  nmId: string | number;
  field: string;
  value: string | number;
};

export async function patchUnitInput(payload: PatchUnitInputPayload): Promise<{ message: string }> {
  const res = await fetch(`${API_URL}/wb-unit-input/single`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    next: {
      tags: ['unit-table'],
    },
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Ошибка обновления');
  }
  return json;
}

export type PatchSearchPercentPayload = {
  workspaceId: number;
  sid: string;
  date: string;
  nmId: string | number;
  searchPercent: number;
};

export async function patchSearchPercent(payload: PatchSearchPercentPayload): Promise<{ message: string }> {
  const { workspaceId, sid, ...body } = payload;
  const res = await fetch(`${API_URL}/wb-search-percents?workspaceId=${workspaceId}&sid=${sid}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(body),
    next: {
      tags: ['unit-table'],
    },
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Ошибка обновления');
  }
  return json;
}

/**
 * Получает данные checklist с поддержкой пагинации
 * @param nmId - ID товара
 * @param workspaceId - ID рабочего пространства
 * @param startDate - Начальная дата (опционально)
 * @param endDate - Конечная дата (опционально)
 * @param page - Номер страницы (по умолчанию 1)
 * @param limit - Количество товаров на странице (по умолчанию 10)
 * @returns Promise с данными и метаданными пагинации
 */
export async function getWbChecklistRange<T>({
  nmId,
  startDate,
  endDate,
  workspaceId,
  page = 1,
  limit = 10,
}: {
  nmId: string | number;
  startDate?: string;
  endDate?: string;
  workspaceId: number;
  page?: number;
  limit?: number;
}): Promise<T> {
  const params = new URLSearchParams({
    nmId: String(nmId),
    workspaceId: String(workspaceId),
    page: String(page),
    limit: String(limit),
  });

  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);

  const url = `${API_URL}/wb-checklist/range?${params.toString()}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}

export async function getWbCard<T>(id: string): Promise<T> {
  const res = await fetch(`${API_URL}/wb-cards/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}

export async function getWbRnpOptions<T>(workspaceId: number): Promise<T> {
  const res = await fetch(`${API_URL}/wb-filters/wb-rnp?workspaceId=${workspaceId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}

export interface WbTag {
  createdAt: string;
  id: number;
  name: string;
  updatedAt: string;
  workspaceId: number;
}
export async function getTags(workspaceId: number): Promise<WbTag[]> {
  const res = await fetch(`${API_URL}/wb-tags?workspaceId=${workspaceId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}

export interface WbRnpFilter {
  type: 'category' | 'brand' | 'tag' | 'splice';
  values: string[];
}

export interface GetWbRnpCommonPayload {
  filters?: WbRnpFilter[];
  month: number;
  buyoutType?: 'fact' | 'expected';
  drrType?: 'orders' | 'buyouts';
}

export interface GetWbRnpCommonQuery {
  workspaceId: number;
  sid: string;
  noCache?: boolean;
}

export async function getWbRnpCommon<T>(
  query: GetWbRnpCommonQuery,
  payload: GetWbRnpCommonPayload,
): Promise<T> {
  const { workspaceId, sid = 'all', noCache } = query;
  const { filters, month, buyoutType, drrType } = payload;

  const url = new URL(`${API_URL}/wb-rnp/common`);
  url.searchParams.append('workspaceId', workspaceId.toString());
  url.searchParams.append('sid', sid.toString());
  if (noCache !== undefined) {
    url.searchParams.append('noCache', noCache.toString());
  }

  const body: { month: number; filters?: WbRnpFilter[]; buyoutType?: string; drrType?: string } = {
    month,
  };

  if (filters !== undefined) {
    body.filters = filters;
  }
  if (buyoutType !== undefined) {
    body.buyoutType = buyoutType;
  }
  if (drrType !== undefined) {
    body.drrType = drrType;
  }

  const res = await fetch(url.toString(), {
    method: 'POST',
    body: JSON.stringify(body),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}

export async function addNewTag(workspaceId: number, tag: { name: string }) {
  const res = await fetch(`${API_URL}/wb-tags?workspaceId=${workspaceId}`, {
    method: 'POST',
    body: JSON.stringify(tag),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}

export async function updateTag(workspaceId: number, tag: { name: string; id: number }) {
  const res = await fetch(`${API_URL}/wb-tags?tagId=${tag.id}&workspaceId=${Number(workspaceId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ name: tag.name }),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}

export async function deleteTag(workspaceId: number, tag: { id: number }) {
  const res = await fetch(`${API_URL}/wb-tags?tagId=${tag.id}&workspaceId=${Number(workspaceId)}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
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
  sort: string;
  buyoutType?: string;
  drrType?: string;
}

export async function getWbRnpCards<T>(
  query: GetWbRnpCardsQuery,
  payload: GetWbRnpCardsPayload,
): Promise<T> {
  const { workspaceId, sid, page, limit } = query;
  const { filters, month, sort, buyoutType, drrType } = payload;

  const url = new URL(`${API_URL}/wb-rnp/cards`);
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
    sort: string;
    filters?: WbRnpFilter[];
    buyoutType?: string;
    drrType?: string;
  } = {
    month,
    sort,
  };

  if (filters !== undefined) {
    body.filters = filters;
  }
  if (buyoutType !== undefined) {
    body.buyoutType = buyoutType;
  }
  if (drrType !== undefined) {
    body.drrType = drrType;
  }

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify(body),
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}

export async function addTagsToCart(
  workspaceId: number,
  data: { sid: number; nmId: number; tagIds: Array<number | undefined> },
) {
  const { sid, nmId, tagIds } = data;
  const res = await fetch(
    `${API_URL}/wb-tags/cards/${sid}/${nmId}/add?workspaceId=${workspaceId}`,
    {
      method: 'POST',
      body: JSON.stringify({ tagIds: tagIds.filter((el) => el) }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    },
  );

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}

export async function deleteTagFromCard(
  workspaceId: number,
  data: { sid: number; nmId: number; tagId: number },
) {
  const { sid, nmId, tagId } = data;
  const res = await fetch(
    `${API_URL}/wb-tags/cards/${sid}/${nmId}/tags/${tagId}?workspaceId=${workspaceId}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    },
  );

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}

export interface SearchKeyType {
  nmId: number;
  searchKey: string;
  isActive?: boolean;
}
export interface SearchKeyDto {
  createdAt: string;
  nmId: string;
  searchKey: string;
  sid: string;
  updatedAt: string;
  workspaceId: number;
  isActive?: boolean;
}

export async function addSearchKey(workspaceId: number, data: SearchKeyType[], sid?: string) {
  return apiRequest(`${API_URL}/wb-search-keys?workspaceId=${workspaceId}&sid=${sid}`, 'POST', {
    items: data,
  });
}
export async function getSearchKeys(
  workspaceId: number,
  sid?: string,
  nmId?: number,
  // searchKey?: string,
): Promise<SearchKeyDto[]> {
  return apiRequest(
    `${API_URL}/wb-search-keys?workspaceId=${workspaceId}&sid=${sid}&nmId=${nmId}`,
    'GET',
  );
}
export async function deleteSearchKey(workspaceId: number, value: SearchKeyType[], sid?: string) {
  return apiRequest(`${API_URL}/wb-search-keys?workspaceId=${workspaceId}&sid=${sid}`, 'DELETE', {
    items: value,
  });
}

interface SearchKeysParams {
  workspaceId: number;
  sid: string;
}

export async function enableSearchKey(params: SearchKeysParams, items: SearchKeyType[]) {
  const queryParams = new URLSearchParams({
    workspaceId: params.workspaceId.toString(),
    sid: params.sid,
  }).toString();

  const url = `${API_URL}/wb-search-keys/enable?${queryParams}`;

  return apiRequest(url, 'POST', { items: items });
}

export async function disableSearchKey(params: SearchKeysParams, items: SearchKeyType[]) {
  const queryParams = new URLSearchParams({
    workspaceId: params.workspaceId.toString(),
    sid: params.sid,
  }).toString();

  const url = `${API_URL}/wb-search-keys/disable?${queryParams}`;

  return apiRequest(url, 'POST', { items: items });
}

async function apiRequest<T>(
  url: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  body?: unknown,
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  };

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await res.json();

  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || `Ошибка ${res.status}`;
    throw new Error(message);
  }

  return json;
}
