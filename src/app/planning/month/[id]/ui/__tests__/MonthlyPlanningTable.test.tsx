import { render, screen } from '@testing-library/react';
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import MonthlyPlanningTable from '../MonthlyPlanningTable';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';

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
  return <MonthlyPlanningTable table={table} />;
}

describe('MonthlyPlanningTable', () => {
  it('renders table with grid role', () => {
    render(<TableWrapper />);
    expect(screen.getByRole('grid', { name: /unit table/i })).toBeInTheDocument();
  });
});
