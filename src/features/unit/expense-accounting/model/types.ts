export interface ProductOption {
  barcode: string;
  size: string;
}

export interface ExpenseItem {
  nmId: number;
  barcode: string;
  /** Stands for `purchaseCost`. */
  sebesRub: number | null;
  /** Stands for `markingCost`. */
  markirovkaRub: number | null;
  additionalCosts: number | null;
}

export interface ExpenseRecord {
  id: number;
  dateFrom: Date;
  items: ExpenseItem[];
  isSaved: boolean;
}

export interface ExpenseAccountingData {
  options: ProductOption[];
  records: ExpenseRecord[];
}
