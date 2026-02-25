import { Header, HeaderGroup, RowData, Table } from '@tanstack/react-table';

export interface GridItem {
  start: number;
  span: number;
}

interface Result<TRowData extends RowData> {
  getHeaderByGridIndex(
    headerGroup: HeaderGroup<TRowData>,
    gridIndex: number,
  ): Header<TRowData, unknown> | undefined;
  getHeaderGridItem(header: Header<TRowData, unknown>): GridItem | undefined;
}

export function decorateGridToHeaderGroups<TRowData extends RowData>(
  headerGroups: HeaderGroup<TRowData>[],
): Result<TRowData> {
  const leafHeaderRow = headerGroups.slice(-1)[0];

  const getLeafStartAndSpan = (header: Header<TRowData, unknown>) => {
    const leafHeaders = header.getLeafHeaders();
    if (leafHeaders.length === 0) return { start: header.index, span: 1 };
    const firstLeafId = leafHeaders[0].id;
    const start = leafHeaderRow.headers.findIndex((h) => h.id === firstLeafId);
    return { start: start >= 0 ? start : header.index, span: leafHeaders.length };
  };

  const headerGroupGrid = new Map<
    HeaderGroup<TRowData>,
    Map<Header<TRowData, unknown>, GridItem>
  >();
  const headerGroupGridStartsMapper = new Map<
    HeaderGroup<TRowData>,
    Map<number, Header<TRowData, unknown>>
  >();

  for (const headerGroup of headerGroups) {
    const headerGroupMap = new Map<Header<TRowData, unknown>, GridItem>();
    const headerGroupMapperMap = new Map<number, Header<TRowData, unknown>>();

    headerGroupGrid.set(headerGroup, headerGroupMap);
    headerGroupGridStartsMapper.set(headerGroup, headerGroupMapperMap);

    for (const header of headerGroup.headers) {
      const headerGrid = getLeafStartAndSpan(header);
      headerGroupMap.set(header, headerGrid);

      headerGroupMapperMap.set(headerGrid.start, header);
    }
  }

  return {
    getHeaderByGridIndex: (headerGroup: HeaderGroup<TRowData>, gridIndex: number) => {
      return headerGroupGridStartsMapper.get(headerGroup)?.get(gridIndex);
    },
    getHeaderGridItem: function (header: HeaderGroup<TRowData>['headers'][number]) {
      return headerGroupGrid.get(header.headerGroup as HeaderGroup<TRowData>)?.get(header);
    },
  };
}

export function getTableHeaderGridRows<TRowData>(table: Table<TRowData>) {
  const headerGroups = table.getHeaderGroups();
  return `repeat(${headerGroups.length + 1}, auto)`;
}
