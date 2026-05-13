'use client';

export function saveToLocalStorage(key: string, value: unknown) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(key, JSON.stringify(value));
  }
}

export function readFromLocalStorage(key: string) {
  if (typeof window !== 'undefined') {
    const item = window.localStorage.getItem(key);

    return item ? JSON.parse(item) : null;
  }
}

export function removeFromLocalStorage(key: string) {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(key);
  }
}

export function parseRouteParam(param: string | string[] | undefined): number | undefined {
  if (!param) return undefined;

  const paramStr = Array.isArray(param) ? param[0] : param;
  const numId = Number(paramStr);

  return isNaN(numId) ? undefined : numId;
}
