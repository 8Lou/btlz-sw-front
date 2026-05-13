import { render, screen } from '@testing-library/react';
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import MonthlyPlanningHeader from '../MonthlyPlanningHeader';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import type { MonthlyPlanningFilters } from '../../model/types';
import { TableDataProvider } from '../../context/TableDataContext';

class ResizeObserverMock {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

beforeAll(() => {
  global.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
});

const columnHelper = createColumnHelper<MonthlyPlanningRow>();

const TableWrapper = ({
  filtersOverride,
}: { filtersOverride?: Partial<MonthlyPlanningFilters> } = {}) => {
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
    year: new Date().getFullYear(),
    isWeeklyCalculation: false,
    ...filtersOverride,
  };
  const setFilters = jest.fn();

  return (
    <TableDataProvider
      updateRowData={jest.fn()}
      enqueuePlanningMutation={async (fn) => fn()}
      onUpsertAndRefetch={jest.fn().mockResolvedValue(undefined)}
      allProducts={[]}
      setFilters={setFilters}
      filters={filters}
    >
      <MonthlyPlanningHeader
        table={table}
        filters={filters}
        setFilters={setFilters}
        filterProps={{}}
        onFilterApply={jest.fn()}
        onFilterReset={jest.fn()}
        addSkuFilterProps={{}}
        onAddSkuApply={jest.fn()}
        onAddSkuReset={jest.fn()}
        addSkuRemoveConfirmPopover={{
          open: false,
          onOpenChange: jest.fn(),
          onClose: jest.fn(),
          onConfirm: jest.fn(),
          isLoading: false,
        }}
        isProductFilterEnabled
      />
    </TableDataProvider>
  );
}

describe('MonthlyPlanningHeader', () => {
  it('renders weekly calculation toggle text', () => {
    render(<TableWrapper />);
    expect(screen.getByText(/Понедельный расчёт плана/i)).toBeInTheDocument();
  });

  it('renders month picker with 30-day data label', () => {
    render(<TableWrapper />);
    expect(screen.getByText(/Данные за предыдущие 30Д от:/i)).toBeInTheDocument();
  });

  it('renders add SKU button', () => {
    render(<TableWrapper />);
    expect(screen.getByText('Добавить SKU')).toBeInTheDocument();
  });

  it('filter button has no count when no nmIds are selected in filter', () => {
    render(<TableWrapper />);
    expect(screen.getByRole('button', { name: 'Фильтр' })).toBeInTheDocument();
  });

  it('shows selected filtered product count on filter button when nmIds are set', () => {
    render(<TableWrapper filtersOverride={{ nmId: ['1', '2', '3'] }} />);
    expect(screen.getByRole('button', { name: 'Фильтр (3)' })).toBeInTheDocument();
  });
});
