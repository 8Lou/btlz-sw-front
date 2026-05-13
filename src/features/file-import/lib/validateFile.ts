const AVAILABLE_FILE_TYPES = ['xlsx', 'xls'];

export function validateFileType(fileName: string): boolean {
  const extension = fileName.split('.').pop()?.toLowerCase() || '';

  return AVAILABLE_FILE_TYPES.includes(extension);
}
