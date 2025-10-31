import { Column, Row } from '@/components/baseTable/types';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Group } from '@/components/baseTable/components/groups';

export function useTable(data: Row[], columns: Column[]) {
  const [curSort, setCurSort] = useState<boolean>(true);
  const [curSortValue, setCurSortValue] = useState<string>('');
  const [filteredData, setFilteredData] = useState(data);
  const [sortedData, setSortedData] = useState(data);
  const [currentColumns, setCurrentColumns] = useState(columns.map((el) => el.id));
  const [curFilters, setCurFilters] = useState({
    nmId: [] as string[],
    vendorCode: '',
    brand: '',
    subjectName: '',
    tags: '',
    gluing: '',
  });

  /* filter effect */
  useEffect(() => {
    setFilteredData(
      [...data].filter((row) => {
        return (
          !curFilters.nmId.includes(`${row.nmId}`) &&
          (!curFilters.vendorCode || curFilters.vendorCode.includes(`${row.vendorCode}`)) &&
          (!curFilters.brand || curFilters.brand.includes(`${row.brand}`)) &&
          (!curFilters.subjectName || curFilters.subjectName.includes(`${row.subjectName}`)) &&
          (!curFilters.tags || curFilters.tags.includes(`${row.tags}`))
        );
      }),
    );
  }, [curFilters, data]);

  /* sort effect */
  useEffect(() => {
    if (!curSortValue) {
      setSortedData(filteredData);
      return;
    }
    setSortedData(
      filteredData.slice().sort((a, b) => {
        const first = curSort ? a : b;
        const second = curSort ? b : a;
        if (typeof first[curSortValue] === 'number' && typeof second[curSortValue] === 'number') {
          return first[curSortValue] - second[curSortValue];
        }
        if (typeof first[curSortValue] === 'string' && typeof second[curSortValue] === 'string') {
          return first[curSortValue].localeCompare(second[curSortValue]);
        }
        const isArrayA = Array.isArray(first[curSortValue]);
        const isArrayB = Array.isArray(second[curSortValue]);
        if (isArrayA || isArrayB) {
          const lengthA = isArrayA
            ? (first[curSortValue] as unknown as Array<string | number | null>).length
            : 0;
          const lengthB = isArrayB
            ? (second[curSortValue] as unknown as Array<string | number | null>).length
            : 0;
          return lengthA - lengthB;
        }
        return 0;
      }),
    );
  }, [curSort, curSortValue, filteredData]);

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

  const preparedData = sortedData;

  const activeColumns = columns.filter((c) => currentColumns.includes(c.id));

  // Отдельно выделяем первые две колонки для фиксации
  // const fixedColumns = activeColumns.slice(0, 2);
  const fixedColumns = [activeColumns.find(el => el.id === 'item'), activeColumns.find(el => el.id === 'nmId')].filter(el => el);
  const scrollableColumns = activeColumns.filter((el) => el.id !== 'item' && el.id !== 'nmId');

  const filterFields = useMemo((): {
    nmId: string[];
    vendorCode: string[];
    brand: string[];
    subjectName: string[];
    tags: string[];
  } => {
    const allFields = data.reduce(
      (acc, item) => {
        acc.nmId.add(item.nmId);
        acc.vendorCode.add(item.vendorCode);
        acc.brand.add(item.brand);
        acc.subjectName.add(item.subjectName);

        if (Array.isArray(item.tags)) {
          item.tags.forEach((tag) => acc.tags.add(tag));
        }

        return acc;
      },
      {
        nmId: new Set(),
        vendorCode: new Set(),
        brand: new Set(),
        subjectName: new Set(),
        tags: new Set(),
      },
    );

    return {
      nmId: [...allFields.nmId] as string[],
      vendorCode: [...allFields.vendorCode] as string[],
      brand: [...allFields.brand] as string[],
      subjectName: [...allFields.subjectName] as string[],
      tags: [...allFields.tags] as string[],
    };
  }, [data]);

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

  // Пагинация
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const pageCount = Math.ceil(data.length / pageSize);

  // Хэндлеры смены пагинации
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pageCount) {
      setPage(newPage);
    }
  };

  const handlePageSizeChange = (value: string) => {
    setPageSize(Number(value));
    setPage(1);
  };

  // Срез данных по странице
  const pageData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return preparedData.slice(start, start + pageSize);
  }, [preparedData, page, pageSize]);

  return {
    preparedData,
    updateSort,
    curFilters,
    setCurFilters,
    currentColumns,
    setCurrentColumns,
    fixedColumns,
    scrollableColumns,
    filterFields,
    allWidth,
    activeColumns,
    groups,
    pageData,
    curSortValue,
    curSort,
    filteredData,
    pagination: {
      handlePageChange,
      handlePageSizeChange,
      page,
      pageSize,
      setPage,
      setPageSize,
      pageCount,
    },
  };
}
