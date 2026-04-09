import {
  flatRateAutoBlock,
  flatRateBlock,
  manualBidAutoBlock,
  manualBidBlock,
  manualBidSearchBlock,
  flatRateSearchAutoBlock,
} from '@/app/checklist/[id]/blocks/advertising-block';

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

export const CHECKLIST_TABLE_BLOCKS: ChecklistTableBlock<ChecklistRow>[] = [
  baseBlock,
  // TODO: удалить после реализации блоков
  mockBlock,
  flatRateAutoBlock,
  flatRateBlock,
  flatRateSearchAutoBlock,
  manualBidAutoBlock,
  manualBidBlock,
  manualBidSearchBlock,
];

export const CHECKLIST_ROW_BLOCKS: ChecklistRowBlock<ChecklistRow>[] = [
  { id: 'main', label: 'Основные', getRows: (rows) => rows },
];
