import * as XLSX from 'xlsx';
import { ParsedData } from './types';
import { mapSheetRows, validateSheetData } from './validateSheetData';
import { FileImportError } from './FileImportError';

const FETCH_TIMEOUT_MS = 120_000;
const GOOGLE_AUTH_HOSTNAME = 'accounts.google.com';

const FETCH_OUTCOME = {
  NETWORK: 'network',
  EMPTY: 'empty',
  TIMEOUT: 'timeout',
} as const;

type FetchOutcome = number | (typeof FETCH_OUTCOME)[keyof typeof FETCH_OUTCOME];

/** Matches `gid=<digits>` at the start of a URL hash or after `&`. */
const GID_HASH_REGEX = /(?:^#|&)gid=([0-9]+)/;

export function extractSheetId(url: string): string {
  const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/);

  if (!match) {
    throw new FileImportError('Невалидная ссылка Google Таблицы');
  }

  return match[1];
}

export function extractSheetGid(url: string): string | null {
  try {
    const parsedUrl = new URL(url);
    const gidFromSearch = parsedUrl.searchParams.get('gid');

    if (gidFromSearch) {
      return gidFromSearch;
    }

    const gidFromHash = parsedUrl.hash.match(GID_HASH_REGEX);

    if (gidFromHash) {
      return gidFromHash[1];
    }
  } catch {
    return null;
  }

  return null;
}

export async function fetchGoogleSheetData(sheetId: string, gid?: string | null): Promise<string> {
  const gidParam = gid ? `&gid=${encodeURIComponent(gid)}` : '';
  // gviz/tq возвращает составные заголовки ("date Дата"), ломая backend-валидацию;
  // pub отдаёт HTML логин-страницы для неопубликованных таблиц. Используем только /export.
  const candidateUrls = [
    `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`,
  ];

  const outcomes: FetchOutcome[] = [];

  for (const url of candidateUrls) {
    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(url, { signal: controller.signal });

      if (!response.ok) {
        outcomes.push(response.status);
        continue;
      }

      // Неопубликованные таблицы Google редиректит на accounts.google.com/ServiceLogin
      // и отдаёт HTML со статусом 200, который XLSX.read() молча проглатывает.
      if (new URL(response.url).hostname === GOOGLE_AUTH_HOSTNAME) {
        throw new FileImportError(
          'Google Таблица требует авторизацию. Откройте доступ "Всем, у кого есть ссылка" или опубликуйте таблицу.',
        );
      }

      const csvText = await response.text();

      if (csvText && csvText.trim().length > 0) {
        return csvText;
      }

      outcomes.push(FETCH_OUTCOME.EMPTY);
    } catch (error) {
      if (error instanceof FileImportError) {
        throw error;
      }

      outcomes.push(timedOut ? FETCH_OUTCOME.TIMEOUT : FETCH_OUTCOME.NETWORK);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  const lastStatus = [...outcomes].reverse().find((o): o is number => typeof o === 'number');

  if (lastStatus === 401 || lastStatus === 403) {
    throw new FileImportError(
      `Google Таблица вернула ошибку доступа (HTTP ${lastStatus}). Проверьте, что файл доступен "Всем, у кого есть ссылка", и при необходимости включите "Опубликовать в интернете".`,
    );
  }

  if (lastStatus === 404) {
    throw new FileImportError(
      'Google Таблица не найдена (HTTP 404). Проверьте корректность ссылки и что файл не удален.',
    );
  }

  if (outcomes.length > 0 && outcomes.every((o) => o === FETCH_OUTCOME.EMPTY)) {
    throw new FileImportError('Таблица пуста или не содержит данных');
  }

  if (outcomes.length > 0) {
    console.warn('[fetchGoogleSheetData] all endpoints failed', { outcomes });
  }

  throw new FileImportError(
    'Не удалось загрузить данные из Google Таблицы. Проверьте ссылку и доступ к файлу.',
  );
}

export function parseGoogleSheetData<T = Record<string, string | number | null>>(
  csvText: string,
): ParsedData<T> {
  let wb;

  try {
    wb = XLSX.read(csvText, { type: 'string' });
  } catch {
    throw new FileImportError('Ошибка парсинга данных из Google Таблицы');
  }

  if (!wb.SheetNames || wb.SheetNames.length === 0) {
    throw new FileImportError('Таблица не содержит листов');
  }

  const wsname = wb.SheetNames[0];
  const ws = wb.Sheets[wsname];
  const dataArr = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
  const headers = validateSheetData(dataArr, {
    emptyData: 'Таблица пуста или не содержит данных',
    invalidFormat: 'Неверный формат данных в таблице',
    emptyHeaders: 'Таблица не содержит заголовков',
  });

  const rows = mapSheetRows<T>(dataArr, headers);

  if (rows.length === 0) {
    throw new FileImportError('Таблица не содержит данных для импорта');
  }

  return { headers, rows };
}
