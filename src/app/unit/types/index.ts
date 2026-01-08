type filterField = { title: string; value: string };
export type filterFields = {
  nmId: filterField[];
  vendorCode: filterField[];
  brand: filterField[];
  subjectName: filterField[];
  tags: filterField[];
  gluing: filterField[];
};

export type frontFilters = {
  nmId: string[];
  vendorCode: string;
  brand: string;
  subjectName: string;
  tags: string;
  gluing: string;
};

export type frontSort = {
  field: string;
  direction: string;
};

export type { UnitRow } from './UnitRow';
