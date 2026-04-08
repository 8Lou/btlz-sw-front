import { CellFormat } from '@/shared/ui/table/cells/editable';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import { interpolateHexColor } from '@/shared/lib/color-scale';

export type FlatRateFieldName =
  | 'viewsAuto'
  | 'clicksAuto'
  | 'ctrAuto'
  | 'cpcAuto'
  | 'cpmAuto'
  | 'advSumAuto'
  | 'viewsSearchAuto'
  | 'clicksSearchAuto'
  | 'ctrSearchAuto'
  | 'cpcSearchAuto'
  | 'cpmSearchAuto'
  | 'advSumSearchAuto'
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
  subjectDiffFieldName?: 'ctrAutoSubjectDiff' | 'ctrRsAutoSubjectDiff' | 'ctrSearchAutoSubjectDiff';
  format: CellFormat;
  fractionDigits?: number;
  hasLeftDivider?: boolean;
  type: FlatRateColumnType;
}

interface FlatRateCtrDiffColorRule {
  when: (value: number) => boolean;
  className: string;
}

const FLAT_RATE_CTR_DIFF_COLOR_RULES: FlatRateCtrDiffColorRule[] = [
  { when: (value) => value > 0, className: 'text-green-500' },
  { when: (value) => value < 0, className: 'text-red-500' },
  { when: (value) => value === 0, className: 'text-gray-500' },
];

export const getFlatRateCtrDiffClassName = (value: number | null): string => {
  if (value === null) return 'text-gray-500';

  return (
    FLAT_RATE_CTR_DIFF_COLOR_RULES.find((rule) => rule.when(value))?.className ?? 'text-gray-500'
  );
};

export const getFlatRateCtrAutoSubjectDiffClassName = (value: number | null): string =>
  getFlatRateCtrDiffClassName(value);

export const getFlatRateCtrSearchAutoSubjectDiffClassName = (value: number | null): string =>
  getFlatRateCtrDiffClassName(value);

interface FlatRateCpcShareColorRule {
  when: (share: number) => boolean;
  className: string;
}

const FLAT_RATE_CPC_SHARE_COLOR_RULES: FlatRateCpcShareColorRule[] = [
  { when: (share) => share < 0.5, className: '!bg-mint-300' },
  { when: (share) => share === 0.5, className: '!bg-yellow-300' },
  { when: (share) => share > 0.5, className: '!bg-red-100' },
];
const EPSILON = 1e-9;

export const getFlatRateCpcRsAutoClassName = (
  cpcRsAuto: number | null,
  cpcAuto: number | null,
): string => {
  if (cpcRsAuto === null || cpcAuto === null || cpcAuto === 0) return '';

  const share = cpcRsAuto / cpcAuto;

  return (
    FLAT_RATE_CPC_SHARE_COLOR_RULES.find((rule) =>
      rule.when(Math.abs(share - 0.5) < EPSILON ? 0.5 : share),
    )?.className ?? ''
  );
};

export const getFlatRateCpcAutoClassName = (
  cpcAuto: number | null,
  cpcRsAuto: number | null,
): string => {
  if (cpcAuto === null || cpcRsAuto === null || cpcRsAuto === 0) return '';

  const share = cpcAuto / cpcRsAuto;

  return (
    FLAT_RATE_CPC_SHARE_COLOR_RULES.find((rule) =>
      rule.when(Math.abs(share - 0.5) < EPSILON ? 0.5 : share),
    )?.className ?? ''
  );
};

export const getFlatRateCpcSearchAutoClassName = (
  cpcSearchAuto: number | null,
  cpcAuto: number | null,
): string => {
  if (cpcSearchAuto === null || cpcAuto === null || cpcAuto === 0) return '';

  const share = cpcSearchAuto / cpcAuto;

  return (
    FLAT_RATE_CPC_SHARE_COLOR_RULES.find((rule) =>
      rule.when(Math.abs(share - 0.5) < EPSILON ? 0.5 : share),
    )?.className ?? ''
  );
};

const CLICKS_RS_AUTO_MIN_COLOR = '#B1E6C2';
const CLICKS_RS_AUTO_MAX_COLOR = '#85DFA3';

export const getFlatRateClicksRsAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
): string | null => {
  if (value === null || value === 0 || min === null || max === null) return null;
  if (max <= min) return CLICKS_RS_AUTO_MAX_COLOR;

  const ratio = (value - min) / (max - min);
  return interpolateHexColor(CLICKS_RS_AUTO_MIN_COLOR, CLICKS_RS_AUTO_MAX_COLOR, ratio);
};

export const getFlatRateClicksAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
): string | null => getFlatRateClicksRsAutoColor(value, min, max);

export const getFlatRateClicksSearchAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
): string | null => getFlatRateClicksRsAutoColor(value, min, max);

export const FLAT_RATE_AUTO_COLUMNS: FlatRateColumnConfig[] = [
  {
    id: 'viewsAuto',
    name: 'Показов',
    tooltip: 'Сумма показов по Единой ставке за день',
    fieldName: 'viewsAuto',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'clicksAuto',
    name: 'Кликов',
    tooltip: 'Сумма кликов по Единой ставке за день',
    fieldName: 'clicksAuto',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'ctrAuto',
    name: 'CTR',
    tooltip: 'Показатель кликабельности выбранной карточки товара в Единой ставке за день',
    fieldName: 'ctrAuto',
    subjectDiffFieldName: 'ctrAutoSubjectDiff',
    format: CELL_FORMAT.PERCENT,
    type: 'ctr',
  },
  {
    id: 'cpcAuto',
    name: 'CPC',
    tooltip: 'Средняя цена за клик, за день',
    fieldName: 'cpcAuto',
    format: CELL_FORMAT.RUB,
    fractionDigits: 2,
    type: 'standard',
  },
  {
    id: 'cpmAuto',
    name: 'CPM',
    tooltip:
      'Цена за 1000 показов в Единой ставке за день. Выведена средняя СРМ по всем трём направлениям Единой ставки, с учетом их понижающего коэффициента:\n' +
      '• Поисковая реклама\n' +
      '• Каталог\n' +
      '• Рекомендательные полки\n' +
      '\n' +
      'Понижающий коэффициент динамичен и у каждой РК свой, вычисляется искусственным интеллектом ВБ',
    fieldName: 'cpmAuto',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumAuto',
    name: 'Расходы',
    tooltip: 'Расходы по Единой ставке за день',
    fieldName: 'advSumAuto',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
] as const;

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
    subjectDiffFieldName: 'ctrRsAutoSubjectDiff',
    format: CELL_FORMAT.PERCENT,
    type: 'ctr',
  },
  {
    id: 'cpcRsAuto',
    name: 'CPC',
    tooltip: 'Средняя цена за клик, за весь выбранный период',
    fieldName: 'cpcRsAuto',
    format: CELL_FORMAT.RUB,
    fractionDigits: 2,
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

export const FLAT_RATE_SEARCH_AUTO_COLUMNS: FlatRateColumnConfig[] = [
  {
    id: 'viewsSearchAuto',
    name: 'Показов',
    tooltip: 'описание',
    fieldName: 'viewsSearchAuto',
    format: CELL_FORMAT.NUMBER,
    hasLeftDivider: true,
    type: 'standard',
  },
  {
    id: 'clicksSearchAuto',
    name: 'Кликов',
    tooltip: 'описание',
    fieldName: 'clicksSearchAuto',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'ctrSearchAuto',
    name: 'CTR',
    tooltip:
      'Среднерыночный показатель CTR именно в каталог + полки. Берем обезличенные данные от наших партнеров с десятками тысяч РК',
    fieldName: 'ctrSearchAuto',
    subjectDiffFieldName: 'ctrSearchAutoSubjectDiff',
    format: CELL_FORMAT.PERCENT,
    type: 'ctr',
  },
  {
    id: 'cpcSearchAuto',
    name: 'CPC',
    tooltip: 'Средняя цена за клик, за весь выбранный период',
    fieldName: 'cpcSearchAuto',
    format: CELL_FORMAT.RUB,
    fractionDigits: 2,
    type: 'standard',
  },
  {
    id: 'cpmSearchAuto',
    name: 'CPM',
    tooltip: 'описание',
    fieldName: 'cpmSearchAuto',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumSearchAuto',
    name: 'Расходы',
    tooltip: 'описание',
    fieldName: 'advSumSearchAuto',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
] as const;
