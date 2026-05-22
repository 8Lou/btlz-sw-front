import { apiFetch, type ApiFetchInit } from '@/api/client';
import { resolveBillingApiBase } from '@/features/feature-flags/lib/resolveBillingApiMockEnabled';
import { useFeatureFlagStore } from '@/features/feature-flags/model/store';

export const getBillingApiBase = (): string =>
  resolveBillingApiBase(useFeatureFlagStore.getState().flags);

export class BillingApiError extends Error {
  status: number;
  code?: string;

  constructor(opts: { status: number; message: string; code?: string }) {
    super(opts.message);
    this.name = 'BillingApiError';
    this.status = opts.status;
    this.code = opts.code;
  }
}

async function parseErrorPayload(res: Response): Promise<{ message: string; code?: string }> {
  let json: unknown;

  try {
    json = await res.json();
  } catch {
    return { message: `Ошибка ${res.status}: ${res.statusText}` };
  }

  if (json && typeof json === 'object') {
    const record = json as Record<string, unknown>;
    const raw = record.message;
    let message: string;

    if (Array.isArray(raw)) {
      message = raw.join(', ');
    } else if (typeof raw === 'string') {
      message = raw;
    } else {
      message = `Ошибка ${res.status}`;
    }

    const code = typeof record.code === 'string' ? record.code : undefined;

    return { message, code };
  }

  return { message: `Ошибка ${res.status}: ${res.statusText}` };
}

export async function billingFetch<T>(path: string, init?: ApiFetchInit): Promise<T> {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const res = await apiFetch(`${getBillingApiBase()}${normalized}`, init ?? {});

  if (!res.ok) {
    const { message, code } = await parseErrorPayload(res);

    throw new BillingApiError({ status: res.status, message, code });
  }

  return res.json() as Promise<T>;
}
