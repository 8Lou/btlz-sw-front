export interface WbCardItem {
  nmId: string;
  title: string;
  vendorCode: string;
  brand: string;
  basket: string | null;
}

export interface WbCardsResponse {
  items: WbCardItem[];
}

export interface WbCardsFilterValue {
  title: string;
  value: string;
}

export interface WbCardsFilterGroup {
  type: string;
  label: string;
  values: WbCardsFilterValue[];
}

export type WbCardOrdering = {
  field: string;
  up: string;
  down: string;
};

export interface WbCardsFiltersResponse {
  filters: WbCardsFilterGroup[];
  orderings?: WbCardOrdering[];
}

export interface WbCardsSearchFilter {
  type: string;
  values: string[];
}

export interface WbCardsSearchRequest {
  sids: string[];
  filters: WbCardsSearchFilter[];
}

export const WB_CARDS_FILTER_BULK_SKIPPED_REASONS = ['SKU_NOT_FOUND'] as const;

export type WbCardsFilterBulkSkippedReason = (typeof WB_CARDS_FILTER_BULK_SKIPPED_REASONS)[number];

export interface WbCardsFilterTrackedItem {
  sid: string;
  nmId: number;
  isActive: boolean;
}

export interface WbCardsFilterTrackedRequest {
  items: WbCardsFilterTrackedItem[];
}

export interface WbCardsFilterTrackedSkippedItem {
  sid: string;
  nmId: number;
  reason: WbCardsFilterBulkSkippedReason;
  activeCount?: number;
}

export interface WbCardsFilterTrackedCabinetSummary {
  sid: string;
  name: string;
  totalSkuCount: number;
  activeCount: number;
}

/** Заглушка: расширение summary для UI «Лимиты»; Реальные поля добавятся позже. */
export type WbCardsFilterTrackedCabinetLimits = WbCardsFilterTrackedCabinetSummary & {
  limit?: number | null;
  activationsUsedThisMonth?: number;
  activationsLimitThisMonth?: number | null;
};

export interface WbCardsFilterTrackedWorkspaceTotal {
  totalSkuCount: number;
  activeCount: number;
}

export interface WbCardsFilterTrackedSummary {
  cabinets: WbCardsFilterTrackedCabinetSummary[];
  workspaceTotal: WbCardsFilterTrackedWorkspaceTotal;
}

export interface WbCardsFilterTrackedResponse {
  applied: WbCardsFilterTrackedItem[];
  skipped: WbCardsFilterTrackedSkippedItem[];
  summary: WbCardsFilterTrackedSummary;
}
