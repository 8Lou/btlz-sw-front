import { Column, ColumnName, Row } from '@/components/baseTable/types';
import { useCallback, useMemo, useState } from 'react';
import { Group } from '@/components/baseTable/components/groups';

export function useTable<TRow extends Row>(columns: Column<TRow>[]) {
  const [curSort, setCurSort] = useState<boolean>(false);
  const [curSortValue, setCurSortValue] = useState<string>('nmId');
  const [currentColumns, setCurrentColumns] = useState(columns.map((el) => el.id as ColumnName<TRow>));
  const [curFilters, setCurFilters] = useState({
    nmId: [] as string[],
    vendorCode: '',
    brand: '',
    subjectName: '',
    tags: '',
    gluing: '',
  });

  const updateSort = useCallback(
    (value: string) => {
      if (curSortValue === value) {
        setCurSort(!curSort);
        return;
      }
      setCurSortValue(value);
      setCurSort(true);
    },
    [curSort, curSortValue],
  );

  const activeColumns = useMemo(() => {
    return columns.filter((c) => currentColumns.includes(c.id as ColumnName<TRow>));
  }, [columns, currentColumns]);

  const fixedColumns = [
    activeColumns.find((el) => el.id === 'item'),
    activeColumns.find((el) => el.id === 'nmId'),
  ].filter<Column<TRow>>((el) => el !== undefined);
  const scrollableColumns = activeColumns.filter((el) => el.id !== 'item' && el.id !== 'nmId');

  const allWidth = useMemo(() => {
    return activeColumns.reduce((acc, col) => acc + col.width, 0);
  }, [activeColumns]);

  const groups = useMemo(() => {
    const arr: Group<TRow>[] = [];
    let currentGroup: Group<TRow> | null = null;
    activeColumns.forEach((col) => {
      const groupKey = col.groupId;

      if (groupKey) {
        if (!currentGroup || currentGroup.title !== groupKey) {
          currentGroup = { title: groupKey, columns: [col], groupColor: col.groupColor };
          arr.push(currentGroup as Group<TRow>);
        } else {
          currentGroup.columns.push(col);
        }
      } else {
        arr.push({ title: null, columns: [col] });
        currentGroup = null;
      }
    });

    return arr;
  }, [activeColumns]);

  return {
    updateSort,
    curFilters,
    setCurFilters,
    currentColumns,
    setCurrentColumns,
    fixedColumns,
    scrollableColumns,
    allWidth,
    activeColumns,
    groups,
    curSortValue,
    curSort,
  };
}
