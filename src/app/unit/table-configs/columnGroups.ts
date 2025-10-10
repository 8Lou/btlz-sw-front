export interface ColumnGroup {
  title: string;
  columns: string[];
  color?: string;
}

export const COLUMN_GROUPS: ColumnGroup[] = [
  {
    title: 'Итоговые финансы до ДРР',
    columns: ['expenses', 'profitWithAdv', 'margWithoutAdv', 'naRsDoDrr'],
    color: 'bg-yellow-200',
  },
  {
    title: 'Конверсии карточки 14Д',
    columns: [
      'ctrSearch',
      'clickToCart',
      'cartToOrder',
      'clicksPerCart',
      'clicksPerOrder',
      'clicksPerBuyout',
      'showsPerBuyout',
    ],
    color: 'bg-purple-100',
  },
  {
    title: 'Расчёт максимум',
    columns: ['maxCpc', 'maxCartPrice', 'maxOrderPrice', 'maxDrr'],
    color: 'bg-purple-100',
  },
  {
    title: 'Расчёт по Марже до ДРР',
    columns: ['targetMarg', 'priceBeforeSpp', 'priceWithSpp', 'profit', 'unitRoi'],
    color: 'bg-yellow-100',
  },
  {
    title: 'Расчет по Марже с ДРР',
    columns: ['targetMargWithDrr', 'currentDrr', 'maxCpm', 'maxClickPrice'],
    color: 'bg-yellow-200',
  },
  {
    title: 'Расчёт по ДРР',
    columns: ['targetDrr', 'calcDrrMarg'],
    color: 'bg-purple-100',
  },
];

export const getColumnGroup = (columnKey: string): ColumnGroup | null => {
  return COLUMN_GROUPS.find((group) => group.columns.includes(columnKey)) || null;
};

export const getGroupedColumns = (): string[] => {
  return COLUMN_GROUPS.flatMap((group) => group.columns);
};

export const isGroupedColumn = (columnKey: string): boolean => {
  return getGroupedColumns().includes(columnKey);
};

export const getGroupStructure = (
  visibleColumns: string[],
): Array<{
  type: 'group' | 'single';
  title?: string;
  columns: string[];
  color?: string;
  span: number;
}> => {
  const result: Array<{
    type: 'group' | 'single';
    title?: string;
    columns: string[];
    color?: string;
    span: number;
  }> = [];

  let i = 0;
  while (i < visibleColumns.length) {
    const column = visibleColumns[i];
    const group = getColumnGroup(column);

    if (group) {
      const groupColumns: string[] = [];
      let j = i;

      while (j < visibleColumns.length && group.columns.includes(visibleColumns[j])) {
        groupColumns.push(visibleColumns[j]);
        j++;
      }

      result.push({
        type: 'group',
        title: group.title,
        columns: groupColumns,
        color: group.color,
        span: groupColumns.length,
      });

      i = j;
    } else {
      result.push({
        type: 'single',
        columns: [column],
        span: 1,
      });

      i++;
    }
  }

  return result;
};
