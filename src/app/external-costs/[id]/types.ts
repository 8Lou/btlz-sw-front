export type ExternalCostRow = {
  id: string;
  nmId: number;
  /** Иногда бэк отдает title; если нет — используем nmId */
  title?: string | null;
  vendorCode?: string | null;
  source: string;
  dateIntegration: string;
  dateEnd: string;
  costs: number;
  comment?: string | null;
  /** Может присутствовать в ответе, нужен для delete */
  sid?: string | null;
};

export type ExternalCostsResponse = {
  items: ExternalCostRow[];
  total: number;
  page: number;
  limit: number;
};
