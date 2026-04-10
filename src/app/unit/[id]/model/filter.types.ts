type FilterField = { title: string; value: string; vendorCode?: string; imageUrl?: string };
export type filterFields = {
  nmId: FilterField[];
  vendorCode: FilterField[];
  brand: FilterField[];
  subjectName: FilterField[];
  tags: FilterField[];
  gluing: FilterField[];
};

// TODO: Переименовать в FilterFieldStrList
export type frontFilters = {
  nmId: string[];
  vendorCode: string;
  brand: string;
  subjectName: string;
  tags: string;
  gluing: string;
};

// TODO: Переименовать в FrontSort
export type frontSort = {
  field: string;
  direction: string;
};
