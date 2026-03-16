export const CENTER_CELL_CLASS = 'text-center block w-full';

// Формат отображения значения ячейки в блоках планирования: рубли или проценты
export const CELL_FORMAT = {
  RUB: 'rub',
  PERCENT: 'percent',
} as const;

export type CellFormat = (typeof CELL_FORMAT)[keyof typeof CELL_FORMAT];
