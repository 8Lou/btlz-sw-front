import type { UnitRow } from '@/app/unit/[id]/model';

/** Элемент списка полей фильтрации WB Unit (ответ `getFilterFields`). */
export interface WbUnitFilterField {
  label: string;
  type: string;
  values: { title: string; value: string }[];
}

export interface WbUnitFacetedOptionBase {
  value: string | number;
  title: string;
  count: number;
}

export interface WbUnitNmIdFacetedOption extends WbUnitFacetedOptionBase {
  vendorCode?: string;
  imageUrl?: string;
  sid?: string;
  isActive?: boolean | null;
}

export type WbUnitFilterOptions = Record<string, WbUnitFacetedOptionBase[] | undefined> & {
  nmId?: WbUnitNmIdFacetedOption[];
};

export interface WbUnitDataResponse {
  data: UnitRow[];
  pagination: { total: number };
}

export type DeleteUnitSingle = {
  workspaceId: number;
  sid: string;
  date: string;
  nmId: string;
};

export type DeleteUnitMany = {
  items: DeleteUnitSingle[];
};

export type UnitInputPayload = {
  nm_id: number | string;
  sebes_rub: number | string;
  tax_type: string;
  tax: number | string;
  vat_perc: number | string;
  [key: string]: string | number | undefined;
};

export type PatchUnitInputPayload = {
  sid: string;
  workspaceId: number;
  date: string;
  nmId: string | number;
  field: string;
  value: string | number;
};

export type PatchSearchPercentPayload = {
  workspaceId: number;
  sid: string;
  date: string;
  nmId: string | number;
  searchPercent: number;
};
