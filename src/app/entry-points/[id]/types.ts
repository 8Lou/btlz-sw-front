export type EntrySource = 'search' | 'shelves' | 'external' | 'other';

export const SOURCE_LABEL: Record<EntrySource, string> = {
  search: 'Поиск + Кат.',
  shelves: 'Полки',
  external: 'Внешка',
  other: 'Другое',
};

export interface EntryRowMetrics {
  // Реклама
  spent: number;
  adImpressions: number;
  adClicks: number;
  cpm: number;
  adPercent: number;
  organicPercent: number;
  drrz: number;
  // Маржа до ДРР
  marginPercent: number;
  marginRub: number;
  // Показы
  impressionsCount: number;
  impressionsShare: number;
  // Клики
  clicksCount: number;
  clicksShare: number;
  ctr: number;
  clicksPrice: number;
  clicksMax: number;
  // Корзины
  bagsCount: number;
  bagsShare: number;
  clickToBag: number;
  bagsPrice: number;
  bagsMax: number;
  // Заказы
  ordersCount: number;
  ordersShare: number;
  bagToOrder: number;
  ordersPrice: number;
  ordersMax: number;
  // Конверсии
  impressionToOrder: number;
  clickToOrder: number;
  // Потенциал 10X
  potential10x: number | null;
}

export interface EntryRow extends EntryRowMetrics {
  source: EntrySource | 'total';
}

export interface ProductGroup {
  productId: string;
  title: string;
  article: string;
  imageUrl: string;
  rows: EntryRow[];
}

export type FilterDimension = 'all' | 'cabinet' | 'category' | 'brand' | 'splice';

export const FILTER_LABEL: Record<FilterDimension, string> = {
  all: 'Все',
  cabinet: 'Кабинету',
  category: 'Категории',
  brand: 'Бренду',
  splice: 'Склейке',
};

export interface UploadedReport {
  id: string;
  label: string;
}
