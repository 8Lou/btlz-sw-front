export interface ProductOption {
  barcode: string;
  techSize: string;
}

export interface ExpenseItem {
  barcode: string;
  /** Stands for `purchaseCost`. */
  sebesRub: number | null;
  /** Stands for `markingCost`. */
  markirovkaRub: number | null;
  additionalCosts: number | null;
}

export interface ExpenseRecord {
  entryDate: Date;
  items: ExpenseItem[];
  isSaved: boolean;
}

export interface ExpenseAccountingData {
  options: ProductOption[];
  records: ExpenseRecord[];
}
