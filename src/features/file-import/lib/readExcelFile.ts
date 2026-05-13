import { ParsedData } from './types';
import { parseExcelFile } from './parseExcel';
import { FileImportError } from './FileImportError';

export function readExcelFile<T = Record<string, string | number | null>>(
  file: File,
): Promise<ParsedData<T>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (evt) => {
      if (!evt.target?.result) {
        reject(new FileImportError('Ошибка чтения файла'));

        return;
      }

      try {
        const bstr = evt.target.result as string;
        const parsed = parseExcelFile<T>(bstr);

        resolve(parsed);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new FileImportError('Ошибка чтения файла'));
    };

    reader.onabort = () => {
      reject(new FileImportError('Чтение файла было прервано'));
    };

    reader.readAsBinaryString(file);
  });
}
