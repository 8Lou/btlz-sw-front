import { CellFormat } from '@/shared/ui/table/cells/editable';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';

export type FlatRateFieldName =
  | 'viewsRsAuto'
  | 'clicksRsAuto'
  | 'ctrRsAuto'
  | 'cpcRsAuto'
  | 'cpmRsAuto'
  | 'advSumRsAuto';

export type FlatRateColumnType = 'standard' | 'ctr';

export interface FlatRateColumnConfig {
  id: string;
  name: string;
  tooltip: string;
  fieldName: FlatRateFieldName;
  format: CellFormat;
  type: FlatRateColumnType;
}

export const FLAT_RATE_COLUMNS: FlatRateColumnConfig[] = [
  {
    id: 'viewsRsAuto',
    name: 'Показов',
    tooltip: 'описание',
    fieldName: 'viewsRsAuto',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'clicksRsAuto',
    name: 'Кликов',
    tooltip: 'описание',
    fieldName: 'clicksRsAuto',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'ctrRsAuto',
    name: 'CTR',
    tooltip:
      'Среднерыночный показатель CTR именно в каталог + полки. Берем обезличенные данные от наших партнеров с десятками тысяч РК',
    fieldName: 'ctrRsAuto',
    format: CELL_FORMAT.PERCENT,
    type: 'ctr',
  },
  {
    id: 'cpcRsAuto',
    name: 'CPC',
    tooltip: 'Средняя цена за клик, за весь выбранный период',
    fieldName: 'cpcRsAuto',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'cpmRsAuto',
    name: 'CPM',
    tooltip: 'описание',
    fieldName: 'cpmRsAuto',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumRsAuto',
    name: 'Расходы',
    tooltip: 'описание',
    fieldName: 'advSumRsAuto',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
] as const;
