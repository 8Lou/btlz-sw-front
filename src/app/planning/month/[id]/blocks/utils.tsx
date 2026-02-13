import { createColumnHelper } from '@tanstack/react-table';
import { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

export const columnHelper = createColumnHelper<MonthlyPlanningRow>();

export const WIDTHS = {
  XXSM: 60,
  XSM: 80,
  SM: 100,
  MD: 120,
  LG: 136,
  XL: 150,
  XL2: 166,
  XL3: 180,
  XL4: 200,
  XL5: 250,
};
