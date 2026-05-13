import { TanstackTable } from '@/shared/ui/table';
import type { Meta, StoryObj } from '@storybook/react';
import {
  ColumnDef,
  ColumnPinningState,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Row {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  department: string;
  salary: number;
  city: string;
}

interface WideRow {
  id: string;
  [key: string]: string | number;
}

// ─── Data generators ──────────────────────────────────────────────────────────

const FIRST_NAMES = ['Alice', 'Bob', 'Carol', 'David', 'Eva', 'Frank', 'Grace', 'Henry'];
const LAST_NAMES = ['Smith', 'Jones', 'Brown', 'Taylor', 'Wilson', 'Davis', 'Clark', 'Lewis'];
const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'Sales', 'HR', 'Finance'];
const CITIES = ['New York', 'London', 'Berlin', 'Tokyo', 'Paris', 'Sydney'];

function makeRow(i: number): Row {
  const s = i * 13;

  return {
    id: String(i),
    firstName: FIRST_NAMES[s % FIRST_NAMES.length],
    lastName: LAST_NAMES[(s + 3) % LAST_NAMES.length],
    age: 22 + (s % 40),
    email: `user${i}@example.com`,
    department: DEPARTMENTS[s % DEPARTMENTS.length],
    salary: 40_000 + (s % 60) * 1_000,
    city: CITIES[s % CITIES.length],
  };
}

function makeData(count: number): Row[] {
  return Array.from({ length: count }, (_, i) => makeRow(i));
}

function makeWideData(rows: number, cols: number): WideRow[] {
  return Array.from({ length: rows }, (_, r) => ({
    id: String(r),
    ...Object.fromEntries(Array.from({ length: cols }, (_, c) => [`col${c}`, `R${r}C${c}`])),
  }));
}

// ─── Column definitions ───────────────────────────────────────────────────────

const baseColumns: ColumnDef<Row>[] = [
  { accessorKey: 'id', header: 'ID', size: 60 },
  { accessorKey: 'firstName', header: 'First Name', size: 130 },
  { accessorKey: 'lastName', header: 'Last Name', size: 130 },
  { accessorKey: 'age', header: 'Age', size: 80 },
  { accessorKey: 'email', header: 'Email', size: 220 },
  { accessorKey: 'department', header: 'Department', size: 150 },
  {
    accessorKey: 'salary',
    header: 'Salary',
    size: 110,
    cell: (info) => `$${info.getValue<number>().toLocaleString()}`,
  },
  { accessorKey: 'city', header: 'City', size: 120 },
];

// ─── Story components (hooks require a component boundary in CSF3) ─────────────

// Virtualization — 1000 rows
const VirtualizationTable = () => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [overscan, setOverscan] = useState(15);

  const table = useReactTable({
    data: makeData(1_000),
    columns: baseColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: { sorting },
  });

  return (
    <>
      <p>{overscan}</p>
      <input
        type="number"
        value={overscan}
        onChange={(e) => setOverscan(+e.target.value)}
        placeholder="overscan"
      />
      <div className="relative h-150 border border-gray-300">
        <TanstackTable
          className="h-full"
          table={table}
          config={{
            enableVirtualization: true,
            estimateRowHeight: 33,
            rowOverscan: overscan,
            enableLeftShadow: true,
          }}
        />
      </div>
    </>
  );
};

// Many columns — column virtualization
const ManyColumnsTable = () => {
  const COLS = 50;

  const columns: ColumnDef<WideRow>[] = [
    { accessorKey: 'id', header: 'ID', size: 60 },
    ...Array.from(
      { length: COLS },
      (_, i) =>
        ({
          accessorKey: `col${i}`,
          header: `Col ${i + 1}`,
          size: 120,
        }) satisfies ColumnDef<WideRow>,
    ),
  ];

  const [columnPinning] = useState<ColumnPinningState>({
    left: ['col1', 'col2', 'col3'],
    right: ['col30', 'col31', 'col32'],
  });

  const table = useReactTable({
    data: makeWideData(100, COLS),
    columns,
    getCoreRowModel: getCoreRowModel(),
    state: { columnPinning },
  });
  const [overscan, setOverscan] = useState(15);

  return (
    <>
      <input
        type="number"
        value={overscan}
        onChange={(e) => setOverscan(+e.target.value)}
        placeholder="overscan"
      />

      <div className="relative h-150 border border-gray-300">
        <TanstackTable
          className="h-full"
          table={table}
          config={{
            enableVirtualization: true,
            estimateRowHeight: 33,
            rowOverscan: overscan,
            columnOverscan: overscan,
            enableStickyColumns: true,
          }}
        />
      </div>
    </>
  );
};

// Pinning — left-pinned columns
const PinningTable = () => {
  const [columnPinning] = useState<ColumnPinningState>({
    left: ['id', 'firstName'],
  });

  const table = useReactTable({
    data: makeData(50),
    columns: baseColumns,
    getCoreRowModel: getCoreRowModel(),
    state: { columnPinning },
  });

  return (
    <div style={{ height: 500, border: '1px solid #e5e7eb' }}>
      <TanstackTable
        className="h-full"
        table={table}
        config={{
          enableVirtualization: true,
          estimateRowHeight: 33,
          enableLeftShadow: true,
        }}
      />
    </div>
  );
};

// Grouped headers — multi-level
const GroupedHeadersTable = () => {
  const columns: ColumnDef<Row>[] = [
    { accessorKey: 'id', header: 'ID', size: 60 },
    {
      id: 'name',
      header: 'Name',
      columns: [
        { accessorKey: 'firstName', header: 'First', size: 130 },
        { accessorKey: 'lastName', header: 'Last', size: 130 },
      ],
    },
    {
      id: 'personal',
      header: 'Personal',
      columns: [
        { accessorKey: 'age', header: 'Age', size: 80 },
        { accessorKey: 'city', header: 'City', size: 120 },
      ],
    },
    {
      id: 'work',
      header: 'Work',
      columns: [
        { accessorKey: 'department', header: 'Department', size: 150 },
        {
          accessorKey: 'salary',
          header: 'Salary',
          size: 110,
          cell: (info) => `$${info.getValue<number>().toLocaleString()}`,
        },
        { accessorKey: 'email', header: 'Email', size: 220 },
      ],
    },
  ];

  const table = useReactTable({
    data: makeData(30),
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div style={{ height: 500, border: '1px solid #e5e7eb' }}>
      <TanstackTable
        className="h-full"
        table={table}
        config={{ enableVirtualization: true, estimateRowHeight: 33 }}
      />
    </div>
  );
};

// ─── Meta ─────────────────────────────────────────────────────────────────────

const meta = {
  title: 'Shared/UI/TanstackTable',
  parameters: {
    layout: 'padded',
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

// ─── Stories ──────────────────────────────────────────────────────────────────

export const Virtualization: Story = {
  render: () => <VirtualizationTable />,
  parameters: {
    docs: {
      description: {
        story:
          '1000 строк с включённой row-виртуализацией. ' +
          'Проверяет translateY-позиционирование, measureElement, overscan ' +
          'и guard на !row при быстрой смене данных.',
      },
    },
  },
};

export const ManyColumns: Story = {
  render: () => <ManyColumnsTable />,
  parameters: {
    docs: {
      description: {
        story:
          '50 колонок, 100 строк. Проверяет column virtualization: ' +
          'getColumnVirtualPadding, virtualPaddingLeft/Right, ' +
          'корректность горизонтального скролла.',
      },
    },
  },
};

export const Pinning: Story = {
  render: () => <PinningTable />,
  parameters: {
    docs: {
      description: {
        story:
          'Колонки id и firstName закреплены слева. ' +
          'Проверяет sticky-позиционирование, left-offset из pinning.ts ' +
          'и тень first-unpinned-cell-shadow.',
      },
    },
  },
};

export const GroupedHeaders: Story = {
  render: () => <GroupedHeadersTable />,
  parameters: {
    docs: {
      description: {
        story:
          'Трёхуровневые заголовки: Name, Personal, Work. ' +
          'Проверяет расчёт gridColumn / gridRowStart / gridRowEnd ' +
          'в decorateGridToHeaderGroups и getHeaderCellGridStyle.',
      },
    },
  },
};
