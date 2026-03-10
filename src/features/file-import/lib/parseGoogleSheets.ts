import * as XLSX from 'xlsx';
import { ParsedData } from './types';
import { mapSheetRows, validateSheetData } from './validateSheetData';
import { FileImportError } from './FileImportError';

export function extractSheetId(url: string): string {
  const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (!match) {
    throw new FileImportError('Невалидная ссылка Google Таблицы');
  }
  return match[1];
}

export async function fetchGoogleSheetData(sheetId: string): Promise<string> {
  const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
  const response = await fetch(csvUrl);

  if (!response.ok) {
    throw new FileImportError(
      'Не удалось загрузить данные из Google Таблицы. Проверьте, открыт ли доступ к файлу по ссылке',
    );
  }

  const csvText = await response.text();

  if (!csvText || csvText.trim().length === 0) {
    throw new FileImportError('Таблица пуста или не содержит данных');
  }

  return csvText;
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
