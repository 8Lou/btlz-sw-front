export type EntrySource = 'search' | 'shelves' | 'external' | 'other';

export const SOURCE_LABEL: Record<EntrySource, string> = {
  search: 'Поиск + Кат.',
  shelves: 'Полки',
  external: 'Внешка',
  other: 'Другое',
};

export type AdPercentState = 'none' | 'green' | 'peach' | 'orange' | 'pink';
export type PriceState = 'none' | 'warn' | 'over';

export interface MetricCell {
  value: number | null;
  gradientValue?: number;
}

export interface EntryPointsRowMetrics {
  spent: number;
  adImpressions: number;
  adClicks: number;
  cpm: number;
  adPercent: number;
  adPercentState: AdPercentState;
  organicPercent: number;
  drrz: MetricCell;

  marginPercent: MetricCell;
  marginRub: number;

  impressionsCount: number;
  impressionsShare: MetricCell;

  clicksCount: number;
  clicksShare: MetricCell;
  ctr: number;
  clicksPrice: number;
  clicksPriceState: PriceState;
  clicksMax: number;

  bagsCount: number;
  bagsShare: MetricCell;
  clickToBag: MetricCell;
  bagsPrice: number;
  bagsPriceState: PriceState;
  bagsMax: number;

  ordersCount: number;
  ordersShare: MetricCell;
  bagToOrder: MetricCell;
  ordersPrice: number;
  ordersPriceState: PriceState;
  ordersMax: number;

  impressionToOrder: MetricCell;
  clickToOrder: MetricCell;

  potential10x: MetricCell;
}

export interface EntryPointsRow extends EntryPointsRowMetrics {
  rowId: string;
  source: EntrySource | 'total';
}

export interface EntryPointsProductGroup {
  productId: string;
  title: string;
  article: string;
  imageUrl: string;
  rows: EntryPointsRow[];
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
