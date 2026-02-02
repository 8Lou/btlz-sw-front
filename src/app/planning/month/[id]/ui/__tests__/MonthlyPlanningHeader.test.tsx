import { render, screen } from '@testing-library/react';
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import MonthlyPlanningHeader from '../MonthlyPlanningHeader';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { MonthlyPlanningFilters } from '../../model/types';

const columnHelper = createColumnHelper<MonthlyPlanningRow>();

function TableWrapper() {
  const columns = [
    columnHelper.accessor('nm_id', {
      id: 'nm_id',
      header: 'nm_id',
    }),
  ];
  const table = useReactTable({
    data: [] as MonthlyPlanningRow[],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });
  const filters: MonthlyPlanningFilters = {
    month: 1,
    isWeeklyCalculation: false,
  };
  const setFilters = jest.fn();
  return (
    <MonthlyPlanningHeader
      table={table}
      filters={filters}
      setFilters={setFilters}
    />
  );
}

describe('MonthlyPlanningHeader', () => {
  it('renders filter button', () => {
    render(<TableWrapper />);
    expect(screen.getByRole('button', { name: /фильтр/i })).toBeInTheDocument();
  });

  it('rtenders weekly calculation toggle tex', () => {
    render(<TableWrapper />);
    expect(
      screen.getByText(/Понедельный расчёт плана/i),
    ).toBeInTheDocument();
  });

  it('renders month picker with 30-day data label', () => {
    render(<TableWrapper />);
    expect(
      screen.getByText(/Данные за предыдущие 30Д от:/i),
    ).toBeInTheDocument();
  });
});
