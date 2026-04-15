import { CellFormat } from '@/shared/ui/table/cells/editable';
import { CELL_FORMAT } from '@/app/planning/month/[id]/blocks/constants';
import { colorMixCss } from '@/shared/lib/color-scale';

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

const FLAT_RATE_CPC_SHARE_GRADIENT_STOPS: ReadonlyArray<{ t: number; color: string }> = [
  { t: 0, color: 'var(--color-white)' },
  { t: 0.1, color: 'var(--color-green-250)' },
  { t: 0.2, color: 'var(--color-lime-300)' },
  { t: 0.3, color: 'var(--color-yellow-280)' },
  { t: 0.4, color: 'var(--color-yellow-260)' },
  { t: 0.5, color: 'var(--color-yellow-300)' },
  { t: 0.6, color: 'var(--color-orange-250)' },
  { t: 0.7, color: 'var(--color-orange-300)' },
  { t: 0.8, color: 'var(--color-orange-350)' },
  { t: 0.9, color: 'var(--color-coral-300)' },
  { t: 1, color: 'var(--color-coral-350)' },
];

const interpolateFlatRateCpcShareGradient = (t: number): string => {
  const clamped = Math.min(1, Math.max(0, t));
  const stops = FLAT_RATE_CPC_SHARE_GRADIENT_STOPS;

  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (clamped <= b.t) {
      const span = b.t - a.t;
      const localT = span === 0 ? 0 : (clamped - a.t) / span;
      return colorMixCss(a.color, b.color, localT);
    }
  }

  return stops[stops.length - 1].color;
};

const FLAT_RATE_CPC_MIN_SPAN_RUB = 0.02;

export const getFlatRateCpcShareColor = (
  share: number | null,
  min: number | null,
  max: number | null,
  _checklistMaxCpc?: number | null,
) => {
  if (share === null || min === null || max === null) return null;
  if (share <= min) return 'var(--color-white)';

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
    if (share <= effMin) return 'var(--color-white)';
    const t = (share - effMin) / (effMax - effMin);
    return interpolateFlatRateCpcShareGradient(t);
  }
  return 'var(--color-white)';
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
  getFlatRateColorByGradientRatio(ratio, interpolateFlatRateCpcShareGradient);

const CLICKS_RS_AUTO_MIN_COLOR = 'var(--color-green-150)';
const CLICKS_RS_AUTO_MAX_COLOR = 'var(--color-green-300)';
const CLICKS_RS_AUTO_BASE_COLOR = 'var(--color-white)';

export const getFlatRateClicksRsAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => {
  if (value === null || min === null || max === null) return null;
  if (value <= min) return CLICKS_RS_AUTO_BASE_COLOR;
  if (max <= min) return CLICKS_RS_AUTO_BASE_COLOR;

  const ratio = (value - min) / (max - min);
  return colorMixCss(CLICKS_RS_AUTO_MIN_COLOR, CLICKS_RS_AUTO_MAX_COLOR, ratio);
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
  getFlatRateColorByGradientRatio(ratio, (normalizedRatio) =>
    colorMixCss(CLICKS_RS_AUTO_BASE_COLOR, CLICKS_RS_AUTO_MAX_COLOR, normalizedRatio),
  );

const CPM_RS_AUTO_MIN_COLOR = 'var(--color-yellow-120)';
const CPM_RS_AUTO_MAX_COLOR = 'var(--color-yellow-320)';
const CPM_RS_AUTO_BASE_COLOR = 'var(--color-white)';

export const getFlatRateCpmRsAutoColor = (
  value: number | null,
  min: number | null,
  max: number | null,
) => {
  if (value === null || min === null || max === null) return null;
  if (value <= min) return CPM_RS_AUTO_BASE_COLOR;
  if (max <= min) return CPM_RS_AUTO_BASE_COLOR;

  const ratio = (value - min) / (max - min);
  return colorMixCss(CPM_RS_AUTO_MIN_COLOR, CPM_RS_AUTO_MAX_COLOR, ratio);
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
  getFlatRateColorByGradientRatio(ratio, (normalizedRatio) =>
    colorMixCss(CPM_RS_AUTO_BASE_COLOR, CPM_RS_AUTO_MAX_COLOR, normalizedRatio),
  );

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
