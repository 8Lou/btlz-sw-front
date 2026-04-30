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
import { conversionsBlock } from '@/app/checklist/[id]/blocks/conversions-block';
import { ransomPercentageBlock } from '@/app/checklist/[id]/blocks/ransom-percentage-block';
import { dateOrderBlock } from '@/app/checklist/[id]/blocks/date-order-block';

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
import { createTableGapBlock } from './table-gap-block';
import { notesBlock } from './notes';
import { trafficBlock } from './traffic';
import { searchPositionsBlock } from './search-positions';
import { warningsBlock } from './warnings';
import { externalBlock } from './external';
import { drrBlock } from './drr';
import { stocksBlock } from './stocks';
import { buildSizesBlock } from './sizes';
import { ChecklistResponse } from '../model/checklist.types';
import { profitBlock } from '@/app/checklist/[id]/blocks/profit';
import { costPerPieceBlock } from '@/app/checklist/[id]/blocks/cost-per-piece';
import { transfersBlock } from './transfers';
import { ratingBlock } from './rating';
import { marginalityBlock } from '@/app/checklist/[id]/blocks/marginality';
import { entryPointsBlock } from './entryPoints';

export const builtChecklistTableBlocks: (
  response?: ChecklistResponse,
) => ChecklistTableBlock<ChecklistRow>[] = (response) => [
  baseBlock,
  warningsBlock(response?.warnings?.length ?? 0),
  notesBlock,
  searchPositionsBlock,
  trafficBlock,
  createTableGapBlock('dividing_block_1'),
  flatRateAutoBlock,
  flatRateBlock,
  createTableGapBlock('dividing_block_1_5', { lineOnly: true }),
  flatRateSearchAutoBlock,
  createTableGapBlock('dividing_block_2'),
  manualBidAutoBlock,
  manualBidBlock,
  createTableGapBlock('dividing_block_2_5', { lineOnly: true }),
  manualBidSearchBlock,
  createTableGapBlock('dividing_block_3', { showRightLine: false }),
  manualBidPpcBlock,
  createTableGapBlock('dividing_block_4', { showRightLine: false }),
  entryPointsBlock,
  createTableGapBlock('dividing_block_4_5', { showRightLine: true }),
  externalBlock,
  drrBlock,
  createTableGapBlock('dividing_block_5', { showRightLine: false }),
  stocksBlock,
  buildSizesBlock(response?.days),
  transfersBlock,
  ratingBlock,
  createTableGapBlock('dividing_block_6', { showRightLine: false }),
  conversionsBlock,
  createTableGapBlock('dividing_block_7', { showRightLine: false, showLeftLine: false }),
  ransomPercentageBlock,
  dateOrderBlock,
  createTableGapBlock('dividing_block_8', { showRightLine: false, showLeftLine: false }),
  profitBlock,
  costPerPieceBlock,
  marginalityBlock,
  viewPlanBlock,
];

export const CHECKLIST_ROW_BLOCKS: ChecklistRowBlock<ChecklistRow>[] = [
  { id: 'main', label: 'Основные', getRows: (rows) => rows },
];
