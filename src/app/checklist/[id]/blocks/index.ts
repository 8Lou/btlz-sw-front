import {
  flatRateAutoBlock,
  flatRateBlock,
  manualBidAutoBlock,
  manualBidBlock,
  manualBidPpcBlock,
  manualBidSearchBlock,
  flatRateSearchAutoBlock,
} from '@/app/checklist/[id]/blocks/advertising-block';
import { viewPlanBlock } from '@/app/checklist/[id]/blocks/view-plan-block';

export {
  composeColumns,
  composeColumnsWithSectionBars,
  composeSections,
  composeRowsByBlocks,
  composePinnedColumns,
} from './types';
export type { ChecklistTableBlock, ChecklistRowBlock } from './types';

import type { ChecklistTableBlock, ChecklistRowBlock } from './types';
import type { ChecklistRow } from '../model/ChecklistRow';

import { baseBlock } from './base';
import { mockBlock } from './mock';
import { createTableGapBlock } from './table-gap-block';
import { notesBlock } from './notes';

export const CHECKLIST_TABLE_BLOCKS: ChecklistTableBlock<ChecklistRow>[] = [
  baseBlock,
  notesBlock,
  // TODO: удалить после реализации блоков
  mockBlock,
  createTableGapBlock('dividing_block_1'),
  flatRateAutoBlock,
  flatRateBlock,
  flatRateSearchAutoBlock,
  createTableGapBlock('dividing_block_2'),
  manualBidAutoBlock,
  manualBidBlock,
  manualBidSearchBlock,
  createTableGapBlock('dividing_block_3', { showRightLine: false }),
  manualBidPpcBlock,
  viewPlanBlock,
];

export const CHECKLIST_ROW_BLOCKS: ChecklistRowBlock<ChecklistRow>[] = [
  { id: 'main', label: 'Основные', getRows: (rows) => rows },
];
