import { CellFormat } from '@/shared/ui/table/cells/editable';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import { COLOR_SCALE_COLORS, COLOR_SCALES } from '@/shared/ui/table/cells/colorScale';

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
  | 'advSumRsManual'
  | 'viewsPpc'
  | 'clicksPpc'
  | 'ctrPpc'
  | 'cpcPpc'
  | 'cpmPpc'
  | 'advSumPpc';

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
    | 'ctrSearchManualSubjectDiff'
    | 'ctrPpcSubjectDiff';
  format: CellFormat;
  fractionDigits?: number;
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

export const getFlatRateCtrPpcSubjectDiffClassName = (value: number | null): string =>
  getFlatRateCtrDiffClassName(value);

const flatRateCpcShareScale = COLOR_SCALES.flatRateCpcShare();
const flatRateClicksScale = COLOR_SCALES.flatRateClicks();
const flatRateClicksRsScale = COLOR_SCALES.flatRateClicksRs();
const flatRateCpmScale = COLOR_SCALES.flatRateCpm();
const flatRateCpmRsScale = COLOR_SCALES.flatRateCpmRs();

const FLAT_RATE_CPC_MIN_SPAN_RUB = 0.02;

export const getFlatRateCpcShareColor = (
  share: number | null,
  min: number | null,
  max: number | null,
  _checklistMaxCpc?: number | null,
) => {
  if (share === null || min === null || max === null) return null;

  if (share <= min) return COLOR_SCALE_COLORS.token.white;

  if (max > min) {
    let effMin = min;
    let effMax = max;
    const dataSpan = max - min;
    const spanFloor = Math.max(Math.abs(max) * 0.04, FLAT_RATE_CPC_MIN_SPAN_RUB);

    if (dataSpan < spanFloor) {
      const mid = (min + max) / 2;

      effMin = mid - spanFloor / 2;
      effMax = mid + spanFloor / 2;
    }

    if (share <= effMin) return COLOR_SCALE_COLORS.token.white;

    const t = (share - effMin) / (effMax - effMin);

    return flatRateCpcShareScale(t);
  }

  return COLOR_SCALE_COLORS.token.white;
};

const normalizeGradientRatio = (ratio: number | null | undefined): number | null => {
  if (typeof ratio !== 'number' || Number.isNaN(ratio)) return null;

  return Math.min(1, Math.max(0, ratio));
};

const getFlatRateColorByGradientRatio = (
  ratio: number | null | undefined,
  interpolate: (normalizedRatio: number) => string,
) => {
  const normalizedRatio = normalizeGradientRatio(ratio);

  if (normalizedRatio === null) return null;

  return interpolate(normalizedRatio);
};

export const getFlatRateCpcShareColorByGradient = (ratio: number | null) =>
  getFlatRateColorByGradientRatio(ratio, flatRateCpcShareScale);

const CLICKS_RS_AUTO_BASE_COLOR = COLOR_SCALE_COLORS.token.white;

export const getFlatRateClicksRsAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => {
  if (value === null || min === null || max === null) return null;

  if (value <= min) return CLICKS_RS_AUTO_BASE_COLOR;

  if (max <= min) return CLICKS_RS_AUTO_BASE_COLOR;

  const ratio = (value - min) / (max - min);

  return flatRateClicksRsScale(ratio);
};

export const getFlatRateClicksAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateClicksRsAutoColor(value, min, max);

export const getFlatRateClicksSearchAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateClicksRsAutoColor(value, min, max);

export const getFlatRateClicksRsManualColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateClicksRsAutoColor(value, min, max);

export const getFlatRateClicksManualColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateClicksRsAutoColor(value, min, max);

export const getFlatRateClicksSearchManualColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateClicksRsAutoColor(value, min, max);

export const getFlatRateClicksPpcColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateClicksRsManualColor(value, min, max);

export const getFlatRateClicksColorByGradient = (ratio: number | null) =>
  getFlatRateColorByGradientRatio(ratio, flatRateClicksScale);

const CPM_RS_AUTO_BASE_COLOR = COLOR_SCALE_COLORS.token.white;

export const getFlatRateCpmRsAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => {
  if (value === null || min === null || max === null) return null;

  if (value <= min) return CPM_RS_AUTO_BASE_COLOR;

  if (max <= min) return CPM_RS_AUTO_BASE_COLOR;

  const ratio = (value - min) / (max - min);

  return flatRateCpmRsScale(ratio);
};

export const getFlatRateCpmAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateCpmRsAutoColor(value, min, max);

export const getFlatRateCpmSearchAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateCpmRsAutoColor(value, min, max);

export const getFlatRateCpmRsManualColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateCpmRsAutoColor(value, min, max);

export const getFlatRateCpmManualColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateCpmRsAutoColor(value, min, max);

export const getFlatRateCpmSearchManualColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => getFlatRateCpmRsAutoColor(value, min, max);

export const getFlatRateCpmColorByGradient = (ratio: number | null | undefined) =>
  getFlatRateColorByGradientRatio(ratio, flatRateCpmScale);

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
    tooltip: 'Сумма показов по Рекомендательным полкам за день',
    fieldName: 'viewsRsAuto',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'clicksRsAuto',
    name: 'Кликов',
    tooltip: 'Сумма кликов по Рекомендательным полкам за день',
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
    tooltip: 'Цена за 1000 показов в Рекомендательных полках за день',
    fieldName: 'cpmRsAuto',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumRsAuto',
    name: 'Расходы',
    tooltip: 'Расходы по Рекомендательным полкам за день',
    fieldName: 'advSumRsAuto',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
] as const;

export const FLAT_RATE_SEARCH_AUTO_COLUMNS: FlatRateColumnConfig[] = [
  {
    id: 'viewsSearchAuto',
    name: 'Показов',
    tooltip: 'Сумма показов через Поиск + каталог за день',
    fieldName: 'viewsSearchAuto',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'clicksSearchAuto',
    name: 'Кликов',
    tooltip: 'Сумма кликов по товару через Поиск + каталог за день',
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
    tooltip: 'Цена за 1000 показов в Поиск + каталог за день',
    fieldName: 'cpmSearchAuto',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumSearchAuto',
    name: 'Расходы',
    tooltip: 'Расходы на Поиск+каталог за день',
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
    tooltip: 'Сумма показов по Рекомендательным полкам за день',
    fieldName: 'viewsRsManual',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'clicksRsManual',
    name: 'Кликов',
    tooltip: 'Сумма кликов по Рекомендательным полкам за день',
    fieldName: 'clicksRsManual',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'ctrRsManual',
    name: 'CTR',
    tooltip: 'Показатель кликабельности карточки товара в Рекомендательных полках за день',
    fieldName: 'ctrRsManual',
    subjectDiffFieldName: 'ctrRsManualSubjectDiff',
    format: CELL_FORMAT.PERCENT,
    type: 'ctr',
  },
  {
    id: 'cpcRsManual',
    name: 'CPC',
    tooltip: 'Средняя цена за клик, за день',
    fieldName: 'cpcRsManual',
    format: CELL_FORMAT.RUB,
    fractionDigits: 2,
    type: 'standard',
  },
  {
    id: 'cpmRsManual',
    name: 'CPM',
    tooltip: 'Цена за 1000 показов в Рекомендательных полках за день',
    fieldName: 'cpmRsManual',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumRsManual',
    name: 'Расходы',
    tooltip: 'Расходы по Рекомендательным полкам за день',
    fieldName: 'advSumRsManual',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
] as const;

export const MANUAL_BID_SEARCH_COLUMNS: FlatRateColumnConfig[] = [
  {
    id: 'viewsSearchManual',
    name: 'Показов',
    tooltip: 'Сумма показов через Поиск + каталог за день',
    fieldName: 'viewsSearchManual',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'clicksSearchManual',
    name: 'Кликов',
    tooltip: 'Сумма кликов по товару через Поиск + каталог за день',
    fieldName: 'clicksSearchManual',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'ctrSearchManual',
    name: 'CTR',
    tooltip: 'Показатель кликабельности карточки товара в Поиск + каталог за день',
    fieldName: 'ctrSearchManual',
    subjectDiffFieldName: 'ctrSearchManualSubjectDiff',
    format: CELL_FORMAT.PERCENT,
    type: 'ctr',
  },
  {
    id: 'cpcSearchManual',
    name: 'CPC',
    tooltip: 'Средняя цена за клик, за день',
    fieldName: 'cpcSearchManual',
    format: CELL_FORMAT.RUB,
    fractionDigits: 2,
    type: 'standard',
  },
  {
    id: 'cpmSearchManual',
    name: 'CPM',
    tooltip: 'Цена за 1000 показов в Поиск + каталог за день',
    fieldName: 'cpmSearchManual',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumSearchManual',
    name: 'Расходы',
    tooltip: 'Расходы на Поиск+каталог за день',
    fieldName: 'advSumSearchManual',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
] as const;

export const MANUAL_BID_PPC_COLUMNS: FlatRateColumnConfig[] = [
  {
    id: 'viewsPpc',
    name: 'Показов',
    tooltip: 'Сумма показов по оплате за клик за день',
    fieldName: 'viewsPpc',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'clicksPpc',
    name: 'Кликов',
    tooltip: 'Сумма кликов по оплате за клик за день',
    fieldName: 'clicksPpc',
    format: CELL_FORMAT.NUMBER,
    type: 'standard',
  },
  {
    id: 'ctrPpc',
    name: 'CTR',
    tooltip: 'Показатель кликабельности по оплате за клик за день',
    fieldName: 'ctrPpc',
    subjectDiffFieldName: 'ctrPpcSubjectDiff',
    format: CELL_FORMAT.PERCENT,
    type: 'ctr',
  },
  {
    id: 'cpcPpc',
    name: 'CPC',
    tooltip: 'Средняя цена за клик по оплате за клик за день',
    fieldName: 'cpcPpc',
    format: CELL_FORMAT.RUB,
    fractionDigits: 2,
    type: 'standard',
  },
  {
    id: 'cpmPpc',
    name: 'CPM',
    tooltip: 'Цена за 1000 показов по оплате за клик за день',
    fieldName: 'cpmPpc',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
  {
    id: 'advSumPpc',
    name: 'Расходы',
    tooltip: 'Расходы по оплате за клик за день',
    fieldName: 'advSumPpc',
    format: CELL_FORMAT.RUB,
    type: 'standard',
  },
] as const;
