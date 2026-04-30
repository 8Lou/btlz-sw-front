import type { WbWarning } from '@/api/model';

export interface ChecklistGeneral {
  imageUrl: string;
  nmId: string;
  title: string;
  category: string;
  vendorCode: string;
  brand: string;
  cabinetName: string;
}

export interface ChecklistConversion {
  ctrAutoSubject: number;
  clickToCartAutoSubject: number;
  ctrSearchSubject: number;
  clickToCartSearchSubject: number;
  clickToCartSubject: number;
  cartToOrderSubject: number;
  clickToOrderSubject: number;
  buyoutPercentSubject: number;
  cardRatingSubject: number;
  avgCtrRsAuto?: number;
  avgCtrRsManual?: number;
  avgCtrSearchAuto?: number;
  avgCtrSearchManual?: number;
  avgCtrPpc?: number;
  avgCtrAuto?: number;
  avgCtrManual?: number;
}

export interface ChecklistMaxValues {
  maxDrr: number;
  maxCpc: number;
  maxCpm: number;
  maxOrderPrice: number;
  maxCartPrice: number;
  orderPricePolki?: number;
  orderPriceSearch?: number;
  cartPricePolki?: number;
  cartPriceSearch?: number;
}

export interface ChecklistSummary {
  viewsAuto: number;
  clicksAuto: number;
  ctrAuto: number;
  cpcAuto: number;
  cpmAuto: number;
  advSumAuto: number;
  viewsRsAuto: number;
  clicksRsAuto: number;
  ctrRsAuto: number;
  cpcRsAuto: number;
  cpmRsAuto: number;
  advSumRsAuto: number;
  viewsSearchAuto: number;
  clicksSearchAuto: number;
  ctrSearchAuto: number;
  cpcSearchAuto: number;
  cpmSearchAuto: number;
  advSumSearchAuto: number;
  viewsManual: number;
  clicksManual: number;
  ctrManual: number;
  cpcManual: number;
  cpmManual: number;
  advSumManual: number;
  viewsRsManual: number;
  clicksRsManual: number;
  ctrRsManual: number;
  cpcRsManual: number | null;
  cpmRsManual: number;
  advSumRsManual: number;
  viewsSearchManual: number;
  clicksSearchManual: number;
  ctrSearchManual: number;
  cpcSearchManual: number;
  cpmSearchManual: number;
  advSumSearchManual: number;
  // TODO: оба поля на данный момент отсутствуют на бэке, но уже заложены в модель данных
  profit_plan?: number;
  profit_plan_complete_perc?: number;
  viewsPpc: number;
  clicksPpc: number;
  ctrPpc: number | null;
  cpcPpc: number | null;
  cpmPpc: number | null;
  advSumPpc: number;
  addToCartCount?: number;
  avgPrice?: number;
  cardPrice?: number;
  unitExpenses?: number;
  addToCartConversion?: number;
  // TODO: пока что не понятно какие поля должны быть для группы "Отложенные"
  conversionsDeferredCount?: number;
  conversionsDeferredSum?: number;
  conversionsDeferredPercent?: number;
  ordersSumRub?: number;
  ordersCount?: number;
  orderPrice?: number;
  cartToOrderConversion?: number;
  openCardCountJam?: number;
  externalCosts?: number;
  clickToOrderConversion?: number;
  promoSum?: number;
  promoCount?: number;
  promoTotalCost?: number;
  ordersBuyoutsSumRubFact?: number;
  ordersBuyoutsCountFact?: number;
  ordersSumRubCanceledFact?: number;
  ordersCountCanceledFact?: number;
  ordersSumRubReturnedFact?: number;
  ordersCountReturnedFact?: number;
  advPercent?: number;
  maxAdvPercent?: number;
  cardRating?: number;
  ordersCountTotalCentral?: number;
  localizationPercentCentral?: number;
  ordersPercentCentral?: number;
  ordersCountTotalNorthwest?: number;
  localizationPercentNorthwest?: number;
  ordersPercentNorthwest?: number;
  ordersCountTotalSouthCaucasus?: number;
  localizationPercentSouthCaucasus?: number;
  ordersPercentSouthCaucasus?: number;
  ordersCountTotalVolga?: number;
  localizationPercentVolga?: number;
  ordersPercentVolga?: number;
  ordersCountTotalFareast?: number;
  localizationPercentFareast?: number;
  ordersPercentFareast?: number;
  ordersCountTotalUral?: number;
  localizationPercentUral?: number;
  ordersPercentUral?: number;
  buyoutPercentMonth?: number;
  buyoutPercentDay?: number;
  ordersBuyoutsSumRub?: number;
  ordersBuyoutsCount?: number;
  ordersSumRubCanceled?: number;
  ordersCountCanceled?: number;
  ordersSumRubReturned?: number;
  ordersCountReturned?: number;
  orderPricePolki?: number;
  orderPriceSearch?: number;
  cartPricePolki?: number;
  cartPriceSearch?: number;
}

export interface GradientValue {
  value: number;
  gradientValue: number;
}

export type ChecklistNumericValue = number | GradientValue;

export interface ChecklistSearchCluster {
  searchCluster: string;
  frequency30d: number | null;
  coveragePercent: number | null;
  avgPosition: number | null;
  avgPositionGradient: number | null;
}

export interface ChecklistDay {
  date: string;
  viewsAuto: number;
  clicksAuto: GradientValue;
  advSumAuto: number;
  ctrAuto: number;
  ctrAutoSubjectDiff?: number | null;
  cpcAuto: GradientValue;
  cpmAuto: GradientValue;
  viewsManual: number;
  clicksManual: GradientValue;
  advSumManual: number;
  ctrManual: number;
  ctrManualSubjectDiff?: number | null;
  cpcManual: GradientValue;
  cpmManual: GradientValue;
  viewsPpc: number;
  clicksPpc: GradientValue;
  advSumPpc: number;
  ctrPpc: number;
  ctrPpcSubjectDiff?: number | null;
  cpcPpc: GradientValue;
  cpmPpc: GradientValue;
  viewsRsAuto: number;
  viewsSearchAuto: number;
  clicksRsAuto: GradientValue;
  clicksSearchAuto: GradientValue;
  advSumSearchAuto: number;
  cpcSearchAuto: GradientValue;
  ctrSearchAuto: number;
  ctrSearchAutoSubjectDiff?: number | null;
  cpmSearchAuto: GradientValue;
  viewsRsManual: number;
  viewsSearchManual: number;
  clicksRsManual: GradientValue;
  clicksSearchManual: GradientValue;
  advSumSearchManual: number;
  cpcSearchManual: GradientValue;
  ctrSearchManual: number;
  ctrSearchManualSubjectDiff?: number | null;
  cpmSearchManual: GradientValue;
  // TODO: `profit_plan` / `profit_plan_complete_perc` пока без бэка, заложены в модель.
  // TODO: условное форматирование «Позиции в поиске» в UI невозможно до появления в API полей,
  //   от которых зависит расчёт (сравнение FC с FB, условие по колонке F в спецификации Google Sheets).
  profit_plan?: number;
  profit_plan_complete_perc?: number;
  advSumRsAuto: number;
  cpcRsAuto: GradientValue;
  ctrRsAuto: number;
  ctrRsAutoSubjectDiff: number | null;
  cpmRsAuto: GradientValue;
  advSumRsManual: number;
  cpcRsManual: GradientValue;
  ctrRsManual: number;
  ctrRsManualSubjectDiff?: number | null;
  cpmRsManual: GradientValue;
  addToCartCount?: ChecklistNumericValue;
  avgPrice: ChecklistNumericValue;
  cardPrice?: ChecklistNumericValue;
  unitExpenses: ChecklistNumericValue;
  addToCartConversion?: ChecklistNumericValue;
  // TODO: пока что не понятно какие поля должны быть для группы "Отложенные"
  conversionsDeferredCount?: ChecklistNumericValue;
  conversionsDeferredSum?: ChecklistNumericValue;
  conversionsDeferredPercent?: ChecklistNumericValue;
  ordersSumRub?: ChecklistNumericValue;
  ordersCount?: ChecklistNumericValue;
  orderPrice?: ChecklistNumericValue;
  cartToOrderConversion?: ChecklistNumericValue;
  openCardCountJam: GradientValue;
  organicPercent: GradientValue;
  openCardCount: GradientValue;
  openCardDynamic: number;
  // TODO: на 15 апреля это поле ещё не приходит с бэка. Когда будет исправлено, убрать опциональность
  avgPosition?: number;
  searchClusters?: ChecklistSearchCluster[];
  // TODO: оставить как legacy-совместимость, пока полностью не перейдем на searchClusters
  searchPositionsCube?: number[];
  advSum: number;
  externalCosts: number;
  externalSources: string;
  advPercent: GradientValue;
  stocks: number;
  inWayToClient: number;
  inWayFromClient: number;
  stocksSizes: Record<string, number>;
  returnsPlan: number;
  stocksTotal: GradientValue;
  stocksRub: number;
  returnsPlanRub: number;
  allStocksRub: GradientValue;
  ordersDyn: GradientValue;
  stocksEnoughFor: GradientValue;
  stocksEnoughForWithBuyoutPerc: GradientValue;
  valuationCount: GradientValue;
  cardRating: number;
  localization: GradientValue;
  ordersCountTotalCentral: number;
  localizationPercentCentral: GradientValue;
  ordersCountTotalNorthwest: number;
  localizationPercentNorthwest: GradientValue;
  ordersCountTotalSouthCaucasus: number;
  localizationPercentSouthCaucasus: GradientValue;
  ordersCountTotalVolga: number;
  localizationPercentVolga: GradientValue;
  ordersCountTotalFareast: number;
  localizationPercentFareast: GradientValue;
  ordersCountTotalUral: number;
  localizationPercentUral: GradientValue;
  promoSum: number;
  promoCount: GradientValue;
  promoTotalCost: GradientValue;
  clickToOrderConversion: GradientValue;
  buyoutPercentMonth?: number;
  buyoutPercentDay?: number;
  ordersBuyoutsSumRub?: number;
  ordersBuyoutsCount?: GradientValue;
  ordersSumRubCanceled?: number;
  ordersCountCanceled?: GradientValue;
  ordersSumRubReturned?: number;
  ordersCountReturned?: GradientValue;
  ordersFinalizationRate?: number;
  ordersBuyoutsSumRubFact: number;
  ordersBuyoutsCountFact: GradientValue;
  ordersSumRubCanceledFact: number;
  ordersCountCanceledFact: GradientValue;
  ordersSumRubReturnedFact: number;
  ordersCountReturnedFact: GradientValue;
  entryPoints?: {
    orderPricePolki?: GradientValue;
    orderPriceSearch?: GradientValue;
    cartPricePolki?: GradientValue;
    cartPriceSearch?: GradientValue;
  };
}

export interface ChecklistResponse {
  general: ChecklistGeneral;
  conversion: ChecklistConversion;
  maxValues: ChecklistMaxValues;
  summary: ChecklistSummary;
  days: ChecklistDay[];
  warnings?: WbWarning[];
}

export interface ChecklistFiltersRequest {
  filters: {
    category?: string[];
    tag?: string[];
    nmId?: string[];
  };
}

export interface ChecklistFilterValue {
  title: string;
  value: string;
  vendorCode: string;
  imageUrl: string;
}

export interface ChecklistFilter {
  type: string;
  label: string;
  values: ChecklistFilterValue[];
}

export interface ChecklistFiltersResponse {
  filters: ChecklistFilter[];
}
