import { createContext, RefObject } from 'react';

interface TableElementContextValue {
  tableRef: RefObject<HTMLDivElement | null>;
}

export const TableContext = createContext<TableElementContextValue | null>(null);
