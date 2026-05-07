import { monthlyForecastBlock } from '../monthly-forecast';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import { createMonthlyPlanningRow } from './createMonthlyPlanningRow';

describe('monthlyForecastBlock', () => {
  const createRow = (partial: Partial<MonthlyPlanningRow>): MonthlyPlanningRow =>
    createMonthlyPlanningRow(partial);

  it('has correct id', () => {
    expect(monthlyForecastBlock.id).toBe('monthly_forecast');
  });

  type ForecastColumn = { accessorFn: (r: MonthlyPlanningRow) => unknown };
  type ForecastColumnGroup = { columns: (ForecastColumn | ForecastColumnGroup)[] };

  const getForecastLeafColumns = (group: ForecastColumnGroup): ForecastColumn[] =>
    group.columns.flatMap((column) =>
      'columns' in column ? getForecastLeafColumns(column) : [column],
    );

  it('accessor for forecast columns uses row values with fallbacks', () => {
    const row = createRow({
      marketPeriod1: 10,
      marketPeriod2: 20,
      forecastMarketPercent: 0.5,
      forecastDaysInStock: 15,
      daysInStock: 10,
      forecastPlanMonthSum: 1000,
      forecastPlanMonthCount: 200,
    });

    const group = monthlyForecastBlock.columns[0] as ForecastColumnGroup;
    const leafColumns = getForecastLeafColumns(group);

    const accessorValues = leafColumns.map((col) => col.accessorFn(row));

    expect(accessorValues).toEqual([10, 20, 0.5, 15, null, null, 1000, 200]);
  });
});
