import { flatRateBlock } from '@/app/checklist/[id]/blocks/flat-rate';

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
  flatRateBlock,
  // TODO: удалить после реализации блоков
  mockBlock,
];

export const CHECKLIST_ROW_BLOCKS: ChecklistRowBlock<ChecklistRow>[] = [
  { id: 'main', label: 'Основные', getRows: (rows) => rows },
];
