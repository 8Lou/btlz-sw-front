import { SearchKeyDto } from '@/api/api';
import { ProductOption } from '@/features/unit/expense-accounting';

export interface UnitRow {
  workspaceId: number; // TODO: Этого поля нет
  date: string;
  sid: string;
  imageUrl: string;
  subjectName: string;
  title: string;
  nmId: number;
  vendorCode: string;
  tags: { id: number | string | null; name: string }[];
  searchPercent: number | null;
  searchKeys: SearchKeyDto[];
  sebesRub: number | null;
  markirovkaRub: number | null;
  basePercMp: number | null;
  addPercMp: number | null;
  percMp: number | null;
  percMpRub: number | null;
  dimensions: string;
  volume: number | null;
  logisticPlanWithBuyoutPerc: number | null;
  deliveryMpWithBuyoutRub: number | null;
  perDayStorageFeeCalc: number | null;
  perDayStorageFeeReport: number | null;
  turnover: number | null;
  hranenieRub: number | null;
  acquiringPerc: number | null;
  acquiringRub: number | null;
  priemkaCoefficient: number | null;
  priemkaBaseL: number | null;
  priemkaRub: number | null;
  buyoutPercent: number | null;
  buyoutPercentSpecial: number | null;
  taxType: string | null;
  tax: number | null;
  vatPerc: number | null;
  taxTotalPercWithoutAdv: number | null;
  taxTotalRubWithoutAdv: number | null;
  additionalCosts: number | null;
  discountedPrice: number | null;
  spp: number | null;
  discountedPriceWithSpp: number | null;
  expenses: number | null;
  profitWithoutAdv: number | null;
  margWithoutAdv: number | null;
  roiWithoutAdv: number | null;
  forPayWithoutAdv: number | null;
  ctrSearch: number | null;
  clickToCart: number | null;
  clickToCartGradientPercent: number | null;
  cartToOrder: number | null;
  cartToOrderGradientPercent: number | null;
  clickToOrder: number | null;
  clickToOrderGradientPercent: number | null;
  clicksPerCart: number | null;
  clicksPerOrder: number | null;
  clicksPerBuyout: number | null;
  showsPerBuyout: number | null;
  promoPerc: number | null;
  maxCpm: number | null;
  maxCpc: number | null;
  maxCartPrice: number | null;
  maxOrderPrice: number | null;
  maxDrr: number | null;
  barcodes?: ProductOption[];

  // ------ Поля калькуляторов - не приходят с бэка ------
  drr?: number | null;
  orderPromoPrice?: number | null;
  costPerBuyout?: number | null;
  expensesWithAdv?: number | null;
  profitWithAdv?: number | null;
  margWithAdv?: number | null;
  roiWithAdv?: number | null;
  forPayWithAdv?: number | null;
  margWithoutDrrTargetMarg?: number | null;
  margWithoutDrrPriceWithoutSpp?: number | null;
  margWithoutDrrPriceWithSpp?: number | null;
  margWithoutDrrProfit?: number | null;
  margWithoutDrrRoi?: number | null;
  margWithDrrTargetMarg?: number | null;
  margWithDrrCurrentDrr?: number | null;
  margWithDrrMaxCpm?: number | null;
  margWithDrrMaxCpc?: number | null;
  drrTarget?: number | null;
  drrMarg?: number | null;
  drrMaxCpm?: number | null;
  drrMaxCpc?: number | null;
  // --------------------------------------

  /**  TODO: это поле не приходит, но ожидается в {@link ItemColumn} */
  basket?: string;
}
