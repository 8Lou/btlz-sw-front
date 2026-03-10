// DRR Calculator
export interface DrrCalculatorRequest {
  nmId: number;
  drrTarget: number;
}
export interface DrrCalculatorResponse {
  nmId: number;
  drrTarget: number;
  drrMarg: number | null;
  drrMaxCpm: number | null;
  drrMaxCpc: number | null;
}

// WithAdv Calculator
export interface WithAdvCalculatorRequest {
  nmId: number;
  drr: number;
}
export interface WithAdvCalculatorResponse {
  nmId: number;
  drr: number;
  orderPromoPrice: number | null;
  costPerBuyout: number | null;
  expensesWithAdv: number | null;
  profitWithAdv: number | null;
  margWithAdv: number | null;
  roiWithAdv: number | null;
  forPayWithAdv: number | null;
}

// Marg Without DRR Calculator
export interface MargWithoutDrrCalculatorRequest {
  nmId: number;
  margWithoutDrrTargetMarg: number;
}
export interface MargWithoutDrrCalculatorResponse {
  nmId: number;
  margWithoutDrrTargetMarg: number;
  margWithoutDrrPriceWithoutSpp: number | null;
  margWithoutDrrPriceWithSpp: number | null;
  margWithoutDrrProfit: number | null;
  margWithoutDrrRoi: number | null;
}

// Marg With DRR Calculator
export interface MargWithDrrCalculatorRequest {
  nmId: number;
  margWithDrrTargetMarg: number;
}
export interface MargWithDrrCalculatorResponse {
  nmId: number;
  margWithDrrTargetMarg: number;
  margWithDrrCurrentDrr: number | null;
  margWithDrrMaxCpm: number | null;
  margWithDrrMaxCpc: number | null;
}
