// Блок может быть без section (только колонки) или с section (бар + колонки).
// Новый блок: папка в blocks/, добавление в PLANNING_TABLE_BLOCKS
// и при необходимости в PLANNING_ROW_BLOCKS.

import { planDrrBlock } from '@/app/planning/month/[id]/blocks/plan-drr';

export {
  composeColumns,
  composeColumnsWithSectionBars,
  composeSections,
  composeRowsByBlocks,
} from './types';
export type { PlanningTableBlock, PlanningRowBlock } from './types';
import type { PlanningTableBlock, PlanningRowBlock } from './types';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

import { baseBlock } from './base';
import { revenuePlanBlock } from './revenue-plan';
import { ordersPlanBlock } from './orders-plan';
import { buyoutsPlanBlock } from './buyouts-plan';
import { remainsCalculationBlock } from './remains-calculation';
import { factDataBlock } from './fact-data';
import { monthlyForecastBlock } from '@/app/planning/month/[id]/blocks/monthly-forecast';
import { weeklyPlanCalcBlock } from '@/app/planning/month/[id]/blocks/weekly-plan-calculation';
import { planProfitBlock } from '@/app/planning/month/[id]/blocks/plan-profit';
import { profitCalculationBlock } from '@/app/planning/month/[id]/blocks/profit-calculation';
import {
  planProfitingExpensesBlock,
  planProfitingMainBlock,
  planProfitingMarginsBlock,
} from '@/app/planning/month/[id]/blocks/profit-planning';
import { planByWeekDrrBlock } from '@/app/planning/month/[id]/blocks/plan-by-week-drr';
import { planByWeekPlanMonthBlock } from '@/app/planning/month/[id]/blocks/plan-by-week-plan-month';
import { planByWeekBlock } from '@/app/planning/month/[id]/blocks/plan-by-week';

export const PLANNING_TABLE_BLOCKS: PlanningTableBlock<MonthlyPlanningRow>[] = [
  baseBlock,
  revenuePlanBlock,
  monthlyForecastBlock,
  weeklyPlanCalcBlock,
  ordersPlanBlock,
  buyoutsPlanBlock,
  planDrrBlock,
  planByWeekBlock,
  planByWeekPlanMonthBlock,
  planByWeekDrrBlock,
  remainsCalculationBlock,
  planProfitBlock,
  planProfitingMainBlock,
  planProfitingExpensesBlock,
  planProfitingMarginsBlock,
  profitCalculationBlock,
  factDataBlock,
];

export const PLANNING_ROW_BLOCKS: PlanningRowBlock<MonthlyPlanningRow>[] = [
  { id: 'main', label: 'Основные', getRows: (rows) => rows },
];
