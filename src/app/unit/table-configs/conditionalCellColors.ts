import { ColumnName, Row } from '@/components/baseTable/types';

export const getConditionalCellColor = <TRow extends Row>(
  column: ColumnName<TRow>,
  row: TRow,
  allData?: TRow[],
): string => {
  if (column === 'turnover') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue < 7) {
      return 'bg-red-200';
    }

    if (numValue >= 7 && numValue <= 30) {
      return 'bg-green-200';
    }

    if (numValue > 30 && numValue <= 60) {
      return 'bg-yellow-200';
    }

    if (numValue > 60) {
      return 'bg-red-200';
    }
  }

  if (column === 'priemkaRub') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue === 0) {
      return '';
    }

    if (numValue >= 1.1) {
      if (numValue >= 1.1 && numValue < 2) {
        return 'bg-red-100';
      } else if (numValue >= 2 && numValue < 3) {
        return 'bg-red-200';
      } else if (numValue >= 3 && numValue < 4) {
        return 'bg-red-300';
      } else if (numValue >= 4 && numValue < 6) {
        return 'bg-red-400';
      } else if (numValue >= 6) {
        return 'bg-red-500';
      }
    }
  }

  if (column === 'buyoutPercent') {
    const buyoutPercent = (row as { buyoutPercent: number })['buyoutPercent'];
    const buyoutPercentSpecial = (row as { buyoutPercentSpecial: number })['buyoutPercentSpecial'];

    const buyoutPercentValue =
      typeof buyoutPercent === 'number' ? buyoutPercent : Number(buyoutPercent);
    const buyoutPercentSpecialValue =
      typeof buyoutPercentSpecial === 'number'
        ? buyoutPercentSpecial
        : Number(buyoutPercentSpecial);

    if (isNaN(buyoutPercentValue) || isNaN(buyoutPercentSpecialValue)) {
      return '';
    }

    if (buyoutPercentValue > buyoutPercentSpecialValue) {
      return 'bg-green-200';
    }

    if (buyoutPercentValue < buyoutPercentSpecialValue) {
      return 'bg-red-200';
    }

    return '';
  }

  if (column === 'discountedPrice') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue > 0) {
      return 'bg-green-200';
    }
  }

  if (column === 'expenses') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue > 0) {
      return 'bg-green-200';
    }

    if (numValue < 0) {
      return 'bg-red-200';
    }
  }

  if (column === 'profitWithAdv') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue > 0) {
      return 'bg-green-200';
    }

    if (numValue < 0) {
      return 'bg-red-200';
    }
  }

  if (column === 'naRsDoDrr') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue > 0) {
      return 'bg-green-200';
    }

    if (numValue < 0) {
      return 'bg-red-200';
    }
  }

  if (column === 'margWithoutAdv') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue < 0) {
      return 'bg-red-200';
    }

    if (numValue > 0 && allData && allData.length > 0) {
      const positiveValues = allData
        .map((r) => {
          const val = r[column];
          const num = typeof val === 'number' ? val : Number(val);
          return isNaN(num) || num <= 0 ? null : num;
        })
        .filter((val) => val !== null) as number[];

      if (positiveValues.length > 0) {
        const maxValue = Math.max(...positiveValues);

        const percentile = numValue / maxValue;

        if (percentile <= 0.2) {
          return 'bg-red-200';
        } else if (percentile <= 0.4) {
          return 'bg-red-100';
        } else if (percentile <= 0.6) {
          return 'bg-yellow-200';
        } else if (percentile <= 0.8) {
          return 'bg-yellow-100';
        } else {
          return 'bg-green-200';
        }
      }
    }

    if (numValue > 0) {
      return 'bg-green-100';
    }
  }

  if (column === 'margWithAdv') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue < 0) {
      return 'bg-red-200';
    }

    if (numValue > 0 && allData && allData.length > 0) {
      const positiveValues = allData
        .map((r) => {
          const val = r[column];
          const num = typeof val === 'number' ? val : Number(val);
          return isNaN(num) || num <= 0 ? null : num;
        })
        .filter((val) => val !== null) as number[];

      if (positiveValues.length > 0) {
        const maxValue = Math.max(...positiveValues);

        const percentile = numValue / maxValue;

        if (percentile <= 0.2) {
          return 'bg-red-200';
        } else if (percentile <= 0.4) {
          return 'bg-red-100';
        } else if (percentile <= 0.6) {
          return 'bg-yellow-200';
        } else if (percentile <= 0.8) {
          return 'bg-yellow-100';
        } else {
          return 'bg-green-200';
        }
      }
    }

    if (numValue > 0) {
      return 'bg-green-100';
    }
  }

  if (column === 'clickToCart') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue === 0) {
      return 'bg-green-200';
    }

    if (numValue > 0 && allData && allData.length > 0) {
      const positiveValues = allData
        .map((r) => {
          const val = r[column];
          const num = typeof val === 'number' ? val : Number(val);
          return isNaN(num) || num <= 0 ? null : num;
        })
        .filter((val) => val !== null) as number[];

      if (positiveValues.length > 0) {
        const maxValue = Math.max(...positiveValues);

        const percentile = numValue / maxValue;

        if (percentile <= 0.2) {
          return 'bg-red-200';
        } else if (percentile <= 0.4) {
          return 'bg-red-100';
        } else if (percentile <= 0.6) {
          return 'bg-yellow-200';
        } else if (percentile <= 0.8) {
          return 'bg-yellow-100';
        } else {
          return 'bg-green-200';
        }
      }
    }

    if (numValue > 0) {
      return 'bg-red-100';
    }
  }

  if (column === 'cartToOrder') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue === 0) {
      return 'bg-green-200';
    }

    if (numValue > 0 && allData && allData.length > 0) {
      const positiveValues = allData
        .map((r) => {
          const val = r[column];
          const num = typeof val === 'number' ? val : Number(val);
          return isNaN(num) || num <= 0 ? null : num;
        })
        .filter((val) => val !== null) as number[];

      if (positiveValues.length > 0) {
        const maxValue = Math.max(...positiveValues);

        const percentile = numValue / maxValue;

        if (percentile <= 0.2) {
          return 'bg-red-200';
        } else if (percentile <= 0.4) {
          return 'bg-red-100';
        } else if (percentile <= 0.6) {
          return 'bg-yellow-200';
        } else if (percentile <= 0.8) {
          return 'bg-yellow-100';
        } else {
          return 'bg-green-200';
        }
      }
    }

    if (numValue > 0) {
      return 'bg-red-100';
    }
  }
  return '';
};
