import { API_URL } from './config';
import { apiJson } from './client';

export async function login<T>(email: string, password: string): Promise<T> {
  return apiJson<T>(`${API_URL}/auth/login`, {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ email, password }),
  });
}

export async function register<T>(
  email: string,
  name: string,
  password: string,
  invitationToken?: string | null,
): Promise<T> {
  return apiJson<T>(`${API_URL}/auth/register`, {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ email, name, password, invitationToken }),
  });
}

export async function logout<T>(): Promise<T> {
  return apiJson<T>(`${API_URL}/auth/logout`, {
    method: 'POST',
    includeContentType: false,
  });
}

export async function verifyEmail<T>(token: string): Promise<T> {
  return apiJson<T>(`${API_URL}/auth/verify-email`, {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ token }),
  });
}

export async function requestPasswordReset<T>(email: string): Promise<T> {
  return apiJson<T>(`${API_URL}/auth/request-password-reset`, {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword<T>(token: string, password: string): Promise<T> {
  return apiJson<T>(`${API_URL}/auth/reset-password`, {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ token, password }),
  });
}
