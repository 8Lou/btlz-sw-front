import { useContext } from 'react';
import { TableContext } from '../contexts/TableElementContext';

export function useTableContext() {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error('useTableContext must be used within TableContext.Provider');
  }
  return context;
}
