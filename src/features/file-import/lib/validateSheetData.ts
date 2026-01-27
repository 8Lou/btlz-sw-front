import { FileImportError } from './FileImportError';

type ValidationMessages = {
  emptyData: string;
  invalidFormat: string;
  emptyHeaders: string;
};

export function validateSheetData(
  dataArr: unknown[][],
  messages: ValidationMessages,
): string[] {
  const { emptyData, invalidFormat, emptyHeaders } = messages;

  if (!dataArr || dataArr.length === 0) {
    throw new FileImportError(emptyData);
  }

  if (!Array.isArray(dataArr[0])) {
    throw new FileImportError(invalidFormat);
  }

  const headers = dataArr[0] as string[];

  if (!headers || headers.length === 0) {
    throw new FileImportError(emptyHeaders);
  }

  return headers;
}

export function mapSheetRows<T = Record<string, string | number | null>>(
  dataArr: unknown[][],
  headers: string[],
): T[] {
  return dataArr
    .slice(1)
    .map((row) => {
      const typedRow = row as (string | number | null)[];
      const obj: Record<string, string | number | null> = {};
      headers.forEach((col, idx) => {
        obj[col] = typedRow[idx] ?? null;
      });
      return obj as T;
    })
    .filter((rowObj) =>
      Object.values(rowObj as Record<string, unknown>).some(
        (val) => val !== undefined && val !== null && val !== '',
      ),
    );
}
