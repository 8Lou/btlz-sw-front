import { createColumnHelper, type ColumnDef } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../model/MonthlyPlanningRow';

const columnHelper = createColumnHelper<MonthlyPlanningRow>();

export const monthlyPlanningColumns: ColumnDef<MonthlyPlanningRow, unknown>[] = [
  columnHelper.accessor('nm_id', {
    header: 'SKU',
    size: 110,
    cell: (ctx) => String(ctx.getValue()),
  }),
  columnHelper.accessor('abc_category', {
    header: 'ABC анализ 30Д',
    size: 160,
    cell: (ctx) => ctx.getValue(),
  }),
  columnHelper.accessor('strategy', {
    header: 'Стратегия',
    size: 140,
    cell: (ctx) => ctx.getValue(),
  }),
  columnHelper.accessor('from_season_plan', {
    header: 'Взять из Плана сезона',
    size: 190,
    cell: (ctx) => (ctx.getValue() ? 'Да' : 'Нет'),
  }),
  columnHelper.accessor('main_cluster', {
    header: 'Главный кластер',
    size: 220,
    cell: (ctx) => ctx.getValue() ?? '',
  }),
  columnHelper.accessor('plan_month', {
    header: 'План месяц',
    size: 140,
    cell: (ctx) => ctx.getValue()?.toLocaleString('ru-RU'),
  }),
  columnHelper.accessor('plan_completion_percent', {
    header: 'Выполнение плана, %',
    size: 170,
    cell: (ctx) => ctx.getValue()?.toLocaleString('ru-RU', { maximumFractionDigits: 2 }),
  }),
];

