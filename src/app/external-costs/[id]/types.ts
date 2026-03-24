export type ExternalCostRow = {
  id: string;
  isDraft?: boolean;
  nmId: number | null;
  /** Иногда бэк отдает title; если нет — используем nmId */
  title?: string | null;
  vendorCode?: string | null;
  source: string;
  dateIntegration: string;
  dateEnd: string;
  costs: number | null;
  comment?: string | null;
  photoUrl?: string;
  /** Может присутствовать в ответе, нужен для delete */
  sid?: string | null;
};

export type ExternalCostsResponse = {
  items: ExternalCostRow[];
  total: number;
  page: number;
  limit: number;
};
