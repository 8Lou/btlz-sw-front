export type ImportType = 'excel' | 'google';

export interface ParsedData<T = Record<string, string | number | null>> {
  headers: string[];
  rows: T[];
}
