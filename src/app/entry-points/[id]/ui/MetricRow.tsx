import clsx from 'clsx';
import type { CSSProperties, ReactNode } from 'react';
import SortIcon from '@/shared/ui/table/SortIcon';
import {
  drrzStyle,
  marginGradientStyle,
  potentialStyle,
  priceClass,
  rkPctClass,
  yellowGradientStyle,
} from '../lib/cellStyles';
import { fmtInt, fmtPct, fmtRub, fmtRub2 } from '../lib/format';
import type { GradientMaxes } from '../lib/useGradientMaxes';
import type { SortDir, SortKey } from '../lib/useEntryPointsSort';
import { SOURCE_LABEL, type EntryRow, type EntrySource } from '../types';
import styles from './EntryPointsTable.module.scss';

export type { GradientMaxes } from '../lib/useGradientMaxes';
export type { SortKey } from '../lib/useEntryPointsSort';

interface MetricRowProps {
  row: EntryRow;
  leftCell?: ReactNode;
  leftRowSpan?: number;
  isSortable?: boolean;
  sortColumn?: SortKey | null;
  sortDir?: SortDir;
  onSort?: (column: SortKey) => void;
  hasMarginGradient?: boolean;
  gradientMaxes?: GradientMaxes;
}

const SRC_BG: Record<EntrySource, string> = {
  search: styles.srcSearch,
  shelves: styles.srcShelves,
  external: styles.srcExternal,
  other: styles.srcOther,
};

const ge = styles.groupEnd;

const MetricRow = ({
  row,
  leftCell,
  leftRowSpan,
  isSortable,
  sortColumn = null,
  sortDir = 'desc',
  onSort,
  hasMarginGradient,
  gradientMaxes,
}: MetricRowProps) => {
  const isTotal = row.source === 'total';
  const srcClass = isTotal ? '' : SRC_BG[row.source as EntrySource];

  const renderCell = (
    column: SortKey,
    content: ReactNode,
    extraClass?: string,
    extraStyle?: CSSProperties,
  ): ReactNode => {
    if (!isSortable) {
      return (
        <td className={extraClass} style={extraStyle}>
          {content}
        </td>
      );
    }
    const sortState = sortColumn === column ? sortDir : 'none';
    const handleClick = () => onSort?.(column);
    return (
      <td className={extraClass} style={extraStyle} onClick={handleClick}>
        <span className={styles.sortableCell}>
          <span>{content}</span>
          <SortIcon width={12} height={12} sortState={sortState} />
        </span>
      </td>
    );
  };

  const yellowShare = (key: keyof GradientMaxes, value: number) =>
    gradientMaxes ? yellowGradientStyle(value, gradientMaxes[key]) : undefined;

  return (
    <tr className={clsx(isTotal ? styles.totalRow : undefined, isSortable && styles.sortableRow)}>
      {leftCell !== undefined && (
        <td className={styles.leftBodyCell} rowSpan={leftRowSpan}>
          {leftCell}
        </td>
      )}
      <td className={clsx(styles.sourceCell, srcClass)}>
        {isTotal ? 'Итог' : SOURCE_LABEL[row.source as EntrySource]}
      </td>

      {/* Реклама */}
      {renderCell('spent', fmtRub(row.spent))}
      {renderCell('adImpressions', fmtInt(row.adImpressions))}
      {renderCell('adClicks', fmtInt(row.adClicks))}
      {renderCell(
        'cpm',
        row.cpm > 0 ? fmtRub(row.cpm) : <span className={styles.dashCell}>-</span>,
      )}
      {renderCell('adPercent', fmtPct(row.adPercent), rkPctClass(row.adPercent))}
      {renderCell('organicPercent', fmtPct(row.organicPercent))}
      {renderCell('drrz', fmtPct(row.drrz), ge, drrzStyle(row.drrz))}

      {/* Маржа */}
      {renderCell(
        'marginPercent',
        fmtPct(row.marginPercent),
        undefined,
        hasMarginGradient ? marginGradientStyle(row.marginPercent) : undefined,
      )}
      {renderCell('marginRub', fmtRub(row.marginRub), ge)}

      {/* Показы */}
      {renderCell('impressionsCount', fmtInt(row.impressionsCount))}
      {renderCell(
        'impressionsShare',
        fmtPct(row.impressionsShare),
        ge,
        yellowShare('impressionsShare', row.impressionsShare),
      )}

      {/* Клики */}
      {renderCell('clicksCount', fmtInt(row.clicksCount))}
      {renderCell(
        'clicksShare',
        fmtPct(row.clicksShare),
        undefined,
        yellowShare('clicksShare', row.clicksShare),
      )}
      {renderCell('ctr', fmtPct(row.ctr))}
      {renderCell(
        'clicksPrice',
        fmtRub2(row.clicksPrice),
        priceClass(row.clicksPrice, row.clicksMax),
      )}
      {renderCell('clicksMax', fmtRub2(row.clicksMax), ge)}

      {/* Корзины */}
      {renderCell('bagsCount', fmtInt(row.bagsCount))}
      {renderCell(
        'bagsShare',
        fmtPct(row.bagsShare),
        undefined,
        yellowShare('bagsShare', row.bagsShare),
      )}
      {renderCell(
        'clickToBag',
        fmtPct(row.clickToBag),
        undefined,
        yellowShare('clickToBag', row.clickToBag),
      )}
      {renderCell('bagsPrice', fmtRub2(row.bagsPrice), priceClass(row.bagsPrice, row.bagsMax))}
      {renderCell('bagsMax', fmtRub2(row.bagsMax), ge)}

      {/* Заказы */}
      {renderCell('ordersCount', fmtInt(row.ordersCount))}
      {renderCell(
        'ordersShare',
        fmtPct(row.ordersShare),
        undefined,
        yellowShare('ordersShare', row.ordersShare),
      )}
      {renderCell(
        'bagToOrder',
        fmtPct(row.bagToOrder),
        undefined,
        yellowShare('bagToOrder', row.bagToOrder),
      )}
      {renderCell(
        'ordersPrice',
        fmtRub2(row.ordersPrice),
        priceClass(row.ordersPrice, row.ordersMax),
      )}
      {renderCell('ordersMax', fmtRub2(row.ordersMax), ge)}

      {/* Конверсии */}
      {renderCell(
        'impressionToOrder',
        fmtPct(row.impressionToOrder),
        undefined,
        yellowGradientStyle(row.impressionToOrder, 1),
      )}
      {renderCell(
        'clickToOrder',
        fmtPct(row.clickToOrder),
        ge,
        yellowShare('clickToOrder', row.clickToOrder),
      )}

      {/* Потенциал 10X */}
      {renderCell(
        'potential10x',
        row.potential10x !== null ? (
          fmtInt(row.potential10x)
        ) : (
          <span className={styles.dashCell}>-</span>
        ),
        styles.potentialCol,
        gradientMaxes ? potentialStyle(row.potential10x, gradientMaxes.potential10x) : undefined,
      )}
    </tr>
  );
};

export default MetricRow;
