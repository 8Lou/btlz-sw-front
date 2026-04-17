export interface WbCardItem {
  nmId: string;
  title: string;
  vendorCode: string;
  brand: string;
  basket: string;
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
