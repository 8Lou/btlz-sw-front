// Блок может быть без section (только колонки) или с section (бар + колонки).
// Новый блок: папка в blocks/, добавление в PLANNING_TABLE_BLOCKS
// и при необходимости в PLANNING_ROW_BLOCKS.

export {
  composeColumns,
  composeColumnsWithSectionBars,
  composeSections,
  composeRowsByBlocks,
} from './types';
export type { PlanningTableBlock, PlanningRowBlock } from './types';

export { baseBlock } from './base';
export { revenuePlanBlock } from './revenue-plan';
export { forecastBlock } from './forecast';

import type { PlanningTableBlock, PlanningRowBlock } from './types';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';
import { baseBlock } from './base';
import { revenuePlanBlock } from './revenue-plan';
import { forecastBlock } from './forecast';

export const PLANNING_TABLE_BLOCKS: PlanningTableBlock<MonthlyPlanningRow>[] = [
  baseBlock,
  revenuePlanBlock,
  forecastBlock,
];

export const PLANNING_ROW_BLOCKS: PlanningRowBlock<MonthlyPlanningRow>[] = [
  { id: 'main', label: 'Основные', getRows: (rows) => rows },
];
