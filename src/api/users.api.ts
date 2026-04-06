import { API_URL } from './config';
import { apiJson } from './client';
import type { EmailChangePayload, MeResponse, PatchMePayload } from './model';

export async function getMe<T = MeResponse>(): Promise<T> {
  return apiJson<T>(`${API_URL}/users/me`, {
    method: 'GET',
    includeContentType: false,
  });
}

export async function patchMe<T>(payload: PatchMePayload): Promise<T> {
  return apiJson<T>(`${API_URL}/users/me`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function requestEmailChange<T>(payload: EmailChangePayload): Promise<T> {
  return apiJson<T>(`${API_URL}/users/me/email-change`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function confirmEmailChange<T>(token: string): Promise<T> {
  return apiJson<T>(`${API_URL}/users/email-change/confirm`, {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ token }),
  });
}
