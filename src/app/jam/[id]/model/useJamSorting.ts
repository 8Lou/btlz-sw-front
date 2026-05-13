import { useEffect, useState } from 'react';
import { type SortingState } from '@tanstack/react-table';
import { readFromLocalStorage, saveToLocalStorage } from '@/utils/webUtils';

const JAM_SORTING_STORAGE_KEY = 'jam-table-sorting';
const DEFAULT_JAM_SORTING: SortingState = [{ id: 'totalOrders', desc: true }];

const isValidSorting = (value: unknown): value is SortingState => {
  if (!Array.isArray(value)) return false;

  return value.every((item) => {
    if (typeof item !== 'object' || item === null) return false;

    return typeof item.id === 'string' && typeof item.desc === 'boolean';
  });
};

const getInitialJamSorting = (): SortingState => {
  try {
    const storedSorting = readFromLocalStorage(JAM_SORTING_STORAGE_KEY);

    if (!isValidSorting(storedSorting)) {
      return DEFAULT_JAM_SORTING;
    }

    return storedSorting;
  } catch (error) {
    console.warn(error);

    return DEFAULT_JAM_SORTING;
  }
};

export const useJamSorting = () => {
  const [sorting, setSorting] = useState<SortingState>(() => getInitialJamSorting());

  useEffect(() => {
    try {
      saveToLocalStorage(JAM_SORTING_STORAGE_KEY, sorting);
    } catch (error) {
      console.warn(error);
    }
  }, [sorting]);

  return {
    sorting,
    setSorting,
  };
};
