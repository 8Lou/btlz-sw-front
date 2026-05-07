import type { Cell, Row } from '@tanstack/react-table';
import { emptyLastSorting, isEmptySortableValue } from './emptyLastSorting';

type TestValue = number | string | boolean | null | undefined;

type TestRow = {
  id: string;
  value: TestValue;
};

const COLUMN_ID = 'value';

function makeRow(
  original: TestRow,
  sortDirection: 'asc' | 'desc' = 'asc',
  index = 0,
): Row<TestRow> {
  const row = {} as Row<TestRow>;
  const cell = {} as Cell<TestRow, unknown>;

  row.index = index;
  row.original = original;
  row.getValue = <TValue>(columnId: string): TValue =>
    original[columnId as keyof TestRow] as TValue;
  cell.column = {
    getIsSorted: () => sortDirection,
  } as Cell<TestRow, unknown>['column'];
  row._getAllCellsByColumnId = () => ({
    [COLUMN_ID]: cell,
  });

  return row;
}

function sortRows(rows: TestRow[], sortDirection: 'asc' | 'desc' = 'asc'): string[] {
  return rows
    .map((row, index) => makeRow(row, sortDirection, index))
    .sort((rowA, rowB) => {
      const sortResult = emptyLastSorting(rowA, rowB, COLUMN_ID);

      if (sortDirection === 'desc') {
        return sortResult * -1;
      }

      return sortResult;
    })
    .map((row) => row.original.id);
}

describe('emptyLastSorting', () => {
  it('treats null, undefined, blanks and dashes as empty values', () => {
    expect(isEmptySortableValue(null)).toBe(true);
    expect(isEmptySortableValue(undefined)).toBe(true);
    expect(isEmptySortableValue('')).toBe(true);
    expect(isEmptySortableValue('   ')).toBe(true);
    expect(isEmptySortableValue('-')).toBe(true);
    expect(isEmptySortableValue('—')).toBe(true);
    expect(isEmptySortableValue('alpha')).toBe(false);
    expect(isEmptySortableValue(false)).toBe(false);
  });

  it('keeps null and undefined at the bottom in descending numeric sort', () => {
    expect(
      sortRows(
        [
          { id: 'empty-null', value: null },
          { id: 'one', value: 1 },
          { id: 'three', value: 3 },
          { id: 'four', value: false },
          { id: 'two', value: 2 },
          { id: 'empty-undefined', value: undefined },
        ],
        'desc',
      ),
    ).toEqual(['four', 'three', 'two', 'one', 'empty-null', 'empty-undefined']);
  });

  it('treats blanks and dash placeholders as empty values', () => {
    expect(
      sortRows([
        { id: 'dash', value: '—' },
        { id: 'beta', value: 'beta' },
        { id: 'space', value: '   ' },
        { id: 'alpha', value: 'alpha' },
        { id: 'hyphen', value: '-' },
      ]),
    ).toEqual(['alpha', 'beta', 'dash', 'space', 'hyphen']);
  });

  it('sorts ISO date strings while keeping empty dates at the bottom', () => {
    expect(
      sortRows([
        { id: 'empty-string', value: '' },
        { id: 'march', value: '2026-03-10' },
        { id: 'january', value: '2026-01-05' },
        { id: 'null-date', value: null },
        { id: 'february', value: '2026-02-14' },
      ]),
    ).toEqual(['january', 'february', 'march', 'empty-string', 'null-date']);
  });

  it('sorts booleans without using unsafe unknown comparisons', () => {
    expect(
      sortRows([
        { id: 'truthy', value: true },
        { id: 'empty', value: null },
        { id: 'falsey', value: false },
      ]),
    ).toEqual(['falsey', 'truthy', 'empty']);
  });
});
