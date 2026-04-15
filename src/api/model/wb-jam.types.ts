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
  totalFrequency: number;
  coveragePerc: number;
  weightedAveragePosition: number;
  weightedAveragePositionTotal: number;
  impressions: number;
  totalOpenCard: number;
  totalAddToCart: number;
  totalOrders: number;
  openToCartConvJam: number;
  cardToOrderConvJam: number;
  salesPercent: number;
  cartConvJam: number;
  totalClicks: number;
  ctr: number;
  totalSum: number;
  totalViews: number;
  advPercent: number;
  maxCpcAdjusted: number;
  cartPrice: number;
  maxCartAdjusted: number;
  orderPrice: number;
  maxOrderAdjusted: number;
  profitWithAdv: number;
  advPotential: number;
  clicksPotential: number;
  ordersPotential: number;
  profitPotential: number;
  maxCpc: number;
  maxCart: number;
  maxOrder: number;
  maxCpm: number;
  cpmApi: number;
  cpcAdv: number;
  cpcGeneral: number;
  drr: number;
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
