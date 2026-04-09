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
  | 'advSumRsAuto'
  | 'viewsManual'
  | 'clicksManual'
  | 'ctrManual'
  | 'cpcManual'
  | 'cpmManual'
  | 'advSumManual'
  | 'viewsSearchManual'
  | 'clicksSearchManual'
  | 'ctrSearchManual'
  | 'cpcSearchManual'
  | 'cpmSearchManual'
  | 'advSumSearchManual'
  | 'viewsRsManual'
  | 'clicksRsManual'
  | 'ctrRsManual'
  | 'cpcRsManual'
  | 'cpmRsManual'
  | 'advSumRsManual';

export type FlatRateColumnType = 'standard' | 'ctr';

export interface FlatRateColumnConfig {
  id: string;
  name: string;
  tooltip: string;
  fieldName: FlatRateFieldName;
  subjectDiffFieldName?:
    | 'ctrAutoSubjectDiff'
    | 'ctrRsAutoSubjectDiff'
    | 'ctrSearchAutoSubjectDiff'
    | 'ctrManualSubjectDiff'
    | 'ctrRsManualSubjectDiff'
    | 'ctrSearchManualSubjectDiff';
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

export const getFlatRateCtrManualSubjectDiffClassName = (value: number | null): string =>
  getFlatRateCtrDiffClassName(value);

export const getFlatRateCtrSearchManualSubjectDiffClassName = (value: number | null): string =>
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

export const getFlatRateCpcRsManualClassName = (
  cpcRsManual: number | null,
  cpcManual: number | null,
): string => {
  if (cpcRsManual === null || cpcManual === null || cpcManual === 0) return '';

  const share = cpcRsManual / cpcManual;

  return (
    FLAT_RATE_CPC_SHARE_COLOR_RULES.find((rule) =>
      rule.when(Math.abs(share - 0.5) < EPSILON ? 0.5 : share),
    )?.className ?? ''
  );
};

export const getFlatRateCpcManualClassName = (
  cpcManual: number | null,
  cpcRsManual: number | null,
): string => {
  if (cpcManual === null || cpcRsManual === null || cpcRsManual === 0) return '';

  const share = cpcManual / cpcRsManual;

  return (
    FLAT_RATE_CPC_SHARE_COLOR_RULES.find((rule) =>
      rule.when(Math.abs(share - 0.5) < EPSILON ? 0.5 : share),
    )?.className ?? ''
  );
};

export const getFlatRateCpcSearchManualClassName = (
  cpcSearchManual: number | null,
  cpcManual: number | null,
): string => {
  if (cpcSearchManual === null || cpcManual === null || cpcManual === 0) return '';

  const share = cpcSearchManual / cpcManual;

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

export const getFlatRateClicksRsManualColor = (
  value: number | null,
  min: number | null,
  max: number | null,
): string | null => getFlatRateClicksRsAutoColor(value, min, max);

export const getFlatRateClicksManualColor = (
  value: number | null,
  min: number | null,
  max: number | null,
): string | null => getFlatRateClicksRsAutoColor(value, min, max);

export const getFlatRateClicksSearchManualColor = (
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

export const MANUAL_BID_COLUMNS: FlatRateColumnConfig[] = [
  {
    id: 'viewsManual',
    name: 'Показов',
    tooltip: 'Сумма показов по Ручной ставке за день',
    fieldName: 'viewsManual',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'clicksManual',
    name: 'Кликов',
    tooltip: 'Сумма кликов по Ручной ставке за день',
    fieldName: 'clicksManual',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'ctrManual',
    name: 'CTR',
    tooltip: 'Показатель кликабельности выбранной карточки товара в Ручной ставке за день',
    fieldName: 'ctrManual',
    subjectDiffFieldName: 'ctrManualSubjectDiff',
    format: CELL_FORMAT.PERCENT,
    type: 'ctr',
  },
  {
    id: 'cpcManual',
    name: 'CPC',
    tooltip: 'Средняя цена за клик, за день',
    fieldName: 'cpcManual',
    format: CELL_FORMAT.RUB,
    fractionDigits: 2,
    type: 'standard',
  },
  {
    id: 'cpmManual',
    name: 'CPM',
    tooltip:
      'Цена за 1000 показов в Ручной ставке за день. Выведена средняя СРМ по всем трём направлениям Ручной ставки, с учетом их понижающего коэффициента:\n' +
      '• Поисковая реклама\n' +
      '• Каталог\n' +
      '• Рекомендательные полки\n' +
      '\n' +
      'Понижающий коэффициент динамичен и у каждой РК свой, вычисляется искусственным интеллектом ВБ',
    fieldName: 'cpmManual',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumManual',
    name: 'Расходы',
    tooltip: 'Расходы по Ручной ставке за день',
    fieldName: 'advSumManual',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
] as const;

export const MANUAL_BID_RS_COLUMNS: FlatRateColumnConfig[] = [
  {
    id: 'viewsRsManual',
    name: 'Показов',
    tooltip: 'описание',
    fieldName: 'viewsRsManual',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'clicksRsManual',
    name: 'Кликов',
    tooltip: 'описание',
    fieldName: 'clicksRsManual',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'ctrRsManual',
    name: 'CTR',
    tooltip: 'описание',
    fieldName: 'ctrRsManual',
    subjectDiffFieldName: 'ctrRsManualSubjectDiff',
    format: CELL_FORMAT.PERCENT,
    type: 'ctr',
  },
  {
    id: 'cpcRsManual',
    name: 'CPC',
    tooltip: 'описание',
    fieldName: 'cpcRsManual',
    format: CELL_FORMAT.RUB,
    fractionDigits: 2,
    type: 'standard',
  },
  {
    id: 'cpmRsManual',
    name: 'CPM',
    tooltip: 'описание',
    fieldName: 'cpmRsManual',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumRsManual',
    name: 'Расходы',
    tooltip: 'описание',
    fieldName: 'advSumRsManual',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
] as const;

export const MANUAL_BID_SEARCH_COLUMNS: FlatRateColumnConfig[] = [
  {
    id: 'viewsSearchManual',
    name: 'Показов',
    tooltip: 'описание',
    fieldName: 'viewsSearchManual',
    format: CELL_FORMAT.NUMBER,
    hasLeftDivider: true,
    type: 'standard',
  },
  {
    id: 'clicksSearchManual',
    name: 'Кликов',
    tooltip: 'описание',
    fieldName: 'clicksSearchManual',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'ctrSearchManual',
    name: 'CTR',
    tooltip: 'описание',
    fieldName: 'ctrSearchManual',
    subjectDiffFieldName: 'ctrSearchManualSubjectDiff',
    format: CELL_FORMAT.PERCENT,
    type: 'ctr',
  },
  {
    id: 'cpcSearchManual',
    name: 'CPC',
    tooltip: 'описание',
    fieldName: 'cpcSearchManual',
    format: CELL_FORMAT.RUB,
    fractionDigits: 2,
    type: 'standard',
  },
  {
    id: 'cpmSearchManual',
    name: 'CPM',
    tooltip: 'описание',
    fieldName: 'cpmSearchManual',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumSearchManual',
    name: 'Расходы',
    tooltip: 'описание',
    fieldName: 'advSumSearchManual',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
] as const;
