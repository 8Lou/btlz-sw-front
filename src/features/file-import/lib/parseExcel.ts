import * as XLSX from 'xlsx';
import { ParsedData } from './types';
import { mapSheetRows, validateSheetData } from './validateSheetData';
import { FileImportError } from './FileImportError';

export function parseExcelFile<T = Record<string, string | number | null>>(
  fileContent: string,
): ParsedData<T> {
  const wb = XLSX.read(fileContent, { type: 'binary' });

  if (!wb.SheetNames || wb.SheetNames.length === 0) {
    throw new FileImportError('Файл не содержит листов');
  }

  const wsname = wb.SheetNames[0];
  const ws = wb.Sheets[wsname];
  const dataArr = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
  const headers = validateSheetData(dataArr, {
    emptyData: 'Файл пуст или не содержит данных',
    invalidFormat: 'Неверный формат данных в файле',
    emptyHeaders: 'Файл не содержит заголовков',
  });

  const rows = mapSheetRows<T>(dataArr, headers);

  if (rows.length === 0) {
    throw new FileImportError('Файл не содержит данных для импорта');
  }

  return { headers, rows };
}
