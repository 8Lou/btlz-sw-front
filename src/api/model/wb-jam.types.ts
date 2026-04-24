export interface WbJamProductDto {
  nmId: number;
  title: string;
  vendorCode: string | null;
  imageUrl: string | null;
}

export interface WbJamUnitSnapshotDto {
  maxCpc: number | null;
  maxCartPrice: number | null;
  maxOrderPrice: number | null;
}

export interface WbJamRowDto {
  textCluster: string;
  totalFrequency: number | null;
  coveragePerc: number | null;
  weightedAveragePosition: number | null;
  weightedAveragePositionTotal: number | null;
  impressions: number | null;
  totalOpenCard: number | null;
  totalAddToCart: number | null;
  totalOrders: number | null;
  openToCartConvJam: number | null;
  cardToOrderConvJam: number | null;
  salesPercent: number | null;
  cartConvJam: number | null;
  totalClicks: number | null;
  ctr: number | null;
  totalSum: number | null;
  totalViews: number | null;
  advPercent: number | null;
  maxCpcAdjusted: number | null;
  cartPrice: number | null;
  maxCartAdjusted: number | null;
  orderPrice: number | null;
  maxOrderAdjusted: number | null;
  profitWithAdv: number | null;
  advPotential: number | null;
  clicksPotential: number | null;
  ordersPotential: number | null;
  profitPotential: number | null;
  maxCpc: number | null;
  maxCart: number | null;
  maxOrder: number | null;
  maxCpm: number | null;
  cpmApi: number | null;
  cpcAdv: number | null;
  cpcGeneral: number | null;
  drr: number | null;
}

export interface WbJamDataResponseDto {
  product: WbJamProductDto;
  unitSnapshot: WbJamUnitSnapshotDto;
  rows: WbJamRowDto[];
  summary: WbJamRowDto;
}

export interface WbJamDataRequestDto {
  workspaceId: number;
  nmId: number;
  dateFrom: string;
  dateTo: string;
}

export interface WbJamFiltersBodyDto {
  category: string[];
  tag: string[];
  nmId: string[];
}

export interface WbJamFilterValueDto {
  title: string;
  value: string;
  vendorCode?: string;
  imageUrl?: string;
}

export interface WbJamFilterDto {
  type: string;
  label: string;
  values: WbJamFilterValueDto[];
}

export interface WbJamFiltersRequestDto {
  filters: WbJamFiltersBodyDto;
}

export interface WbJamRangeDto {
  firstDate: string;
  lastDate: string;
}

export interface WbJamFiltersResponseDto {
  filters: WbJamFilterDto[];
  range: WbJamRangeDto;
}
