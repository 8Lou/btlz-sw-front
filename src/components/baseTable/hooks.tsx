import { Column } from '@/components/baseTable/types';
import { useCallback, useMemo, useState } from 'react';
import { Group } from '@/components/baseTable/components/groups';

export function useTable(columns: Column[]) {
  const [curSort, setCurSort] = useState<boolean>(true);
  const [curSortValue, setCurSortValue] = useState<string>('nmId');
  const [currentColumns, setCurrentColumns] = useState(columns.map((el) => el.id));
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

  const activeColumns = columns.filter((c) => currentColumns.includes(c.id));

  const fixedColumns = [
    activeColumns.find((el) => el.id === 'item'),
    activeColumns.find((el) => el.id === 'nmId'),
  ].filter((el) => el);
  const scrollableColumns = activeColumns.filter((el) => el.id !== 'item' && el.id !== 'nmId');

  const allWidth = useMemo(() => {
    return columns.reduce((acc, col) => acc + col.width, 0);
  }, [columns]);

  // Группировка колонок по groupId или title
  const groups = useMemo(() => {
    const arr: Group[] = [];
    // Проходим по колонкам, группируем по groupId или title
    let currentGroup: Group | null = null;
    activeColumns.forEach((col) => {
      const groupKey = col.groupId;

      // Если у колонки есть группа (groupId или title)
      if (groupKey) {
        if (!currentGroup || currentGroup.title !== groupKey) {
          currentGroup = { title: groupKey, columns: [col], groupColor: col.groupColor };
          arr.push(currentGroup as Group);
        } else {
          currentGroup.columns.push(col);
        }
      } else {
        // Если группа отсутствует - создаем отдельную группу на одну колонку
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
