import { createColumnHelper } from '@tanstack/react-table';
import type { EntryPointsRow } from '../model/entryPointsTypes';

export const columnHelper = createColumnHelper<EntryPointsRow>();

export const COL_METRIC_WIDTH = 86;
export const COL_LEFT_WIDTH = 200;
export const COL_SOURCE_WIDTH = 120;
