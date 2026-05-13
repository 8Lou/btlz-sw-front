export const parsePercentInput = (str: string): number | null => {
  const cleaned = str.replace(/[%\s]/g, '').trim().replace(',', '.');

  if (!cleaned) return null;

  const num = Number(cleaned);

  return Number.isNaN(num) ? null : num / 100;
};
