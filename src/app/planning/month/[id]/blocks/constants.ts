export const CENTER_CELL_CLASS = 'text-center block w-full';

// Формат отображения значения ячейки в блоках планирования: рубли или проценты
//TODO вынести в shared/consts
export const CELL_FORMAT = {
  RUB: 'rub',
  PERCENT: 'percent',
  NUMBER: 'number',
} as const;

//TODO использовать общий CellFormat из //sw-front/src/shared/ui/table/cells/editable/editableCellFormat.ts
export type CellFormat = (typeof CELL_FORMAT)[keyof typeof CELL_FORMAT];
