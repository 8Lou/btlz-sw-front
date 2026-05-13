export class ApiError extends Error {
  statusCode: number;
  statusText: string;

  constructor(message: string, statusCode: number, statusText: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.statusText = statusText;
  }
}

export async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message: string;

    try {
      const json = await res.json();

      message = Array.isArray(json.message)
        ? json.message.join(', ')
        : json.message || `Ошибка ${res.status}`;
    } catch {
      message = `Ошибка ${res.status}: ${res.statusText}`;
    }

    throw new ApiError(message, res.status, res.statusText);
  }

  return res.json();
}

export function getAuthHeaders(includeContentType = true): HeadersInit {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {};

  if (includeContentType) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

function mergeHeaders(base: HeadersInit, extra?: HeadersInit): Headers {
  const out = new Headers(base);

  if (extra) {
    new Headers(extra).forEach((v, k) => out.set(k, v));
  }

  return out;
}

/**
 * Обёртка над fetch: по умолчанию подставляет Bearer и при необходимости Content-Type.
 * Для публичных эндпоинтов — `auth: false`.
 */
export type ApiFetchInit = Omit<RequestInit, 'headers'> & {
  headers?: HeadersInit;
  /** Подмешивать заголовки авторизации (getAuthHeaders). По умолчанию true. */
  auth?: boolean;
  /**
   * При auth: аргумент для getAuthHeaders.
   * При auth: false: только добавить `Content-Type: application/json`, если true.
   * По умолчанию true.
   */
  includeContentType?: boolean;
};

export async function apiFetch(url: string | URL, init: ApiFetchInit = {}): Promise<Response> {
  const { auth = true, includeContentType = true, headers: extraHeaders, ...rest } = init;

  let base: HeadersInit;

  if (auth) {
    base = getAuthHeaders(includeContentType);
  } else if (includeContentType) {
    base = { 'Content-Type': 'application/json' };
  } else {
    base = {};
  }

  const headers = extraHeaders ? mergeHeaders(base, extraHeaders) : base;

  return fetch(url, { ...rest, headers });
}

/** apiFetch + разбор JSON и ошибок по контракту приложения */
export async function apiJson<T>(url: string | URL, init: ApiFetchInit = {}): Promise<T> {
  const res = await apiFetch(url, init);

  return handleResponse<T>(res);
}

export async function apiRequest<T>(
  url: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  body?: unknown,
): Promise<T> {
  return apiJson<T>(url, {
    method,
    body: body ? JSON.stringify(body) : undefined,
  });
}
