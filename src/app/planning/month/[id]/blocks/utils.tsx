import { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import { createColumnHelper } from '@tanstack/react-table';

export const columnHelper = createColumnHelper<MonthlyPlanningRow>();

export const WIDTHS = {
  XXSM: 60,
  XSM: 80,
  SM: 106,
  MD: 120,
  LG: 136,
  XL: 150,
  XL2: 166,
  XL3: 180,
  XL4: 200,
  XL5: 250,
};
