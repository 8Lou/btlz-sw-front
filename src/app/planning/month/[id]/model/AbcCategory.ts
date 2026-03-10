export enum AbcCategory {
  TOP = 'ТОП Развивать',
  DEVELOP = 'Развивать',
  MAINTAIN = 'Удерживать',
  SELL = 'Сливать',
}

export const ABC_OPTIONS = Object.values(AbcCategory);

export type AbcCategoryColors = {
  [key in AbcCategory]: string;
};

export const ABC_COLORS: AbcCategoryColors = {
  [AbcCategory.TOP]: '!bg-[#EFF0FF] !text-gray-800',
  [AbcCategory.DEVELOP]: '!bg-[#FFF8DD] !text-gray-800',
  [AbcCategory.MAINTAIN]: '!bg-[#EAFFF1] !text-gray-800',
  [AbcCategory.SELL]: '!bg-[#f4cccc] !text-gray-800',
};

export const getAbcColor = (value: string): string => {
  const key = value as AbcCategory;
  return key && ABC_COLORS[key] ? ABC_COLORS[key] : '!bg-white !text-gray-800';
};
