import {
  ChartApiResponse,
  ChartData,
  ChartDataItem,
  ChartType,
  ChartValueType,
  DateData,
  WeekSummaryData,
  DynamicsData,
  DualChartData,
  MetricData,
  MonthChartData,
  MonthlyForecastData,
  ProductApiData,
  MonthMetricData,
  DailyDataItem,
  CalculatedDynamicsData,
} from '../../types';
import { formatCurrencyRub, formatNumber, formatPercent } from '@/utils/format';
import {
  calculateDynamicsColors,
  calculateStocksEnoughForColor,
  calculateKrrrPercentColor,
  calculateLocalizationPercentColor,
  calculateWarningsCountColor,
  calculateDailyPlanColor,
  calculateDailyPlanColorForAdv,
} from '../../utils/colorCalculations';
import {
  getAbcAnalysisColor,
  getAdvForecastColor,
  getForecastRatioColor,
} from '../../consts/colorSchemes';

function formatDate(dateStr: string): string {
  const [, month, day] = dateStr.split('-');

  return `${day}.${month}`;
}

function formatDateFull(dateStr: string): string {
  const [year, month, day] = dateStr.split('-');

  return `${day}.${month}.${year}`;
}

function formatDateToISO(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const EMPTY_METRIC_VALUES: [string, string] = ['', ''];
const NOT_IN_UNIT_VALUES: [string, string] = ['', ''];

// [topAgg, botAgg] per metric row: 'sum' for totals, 'avg' for rates/percentages
const WEEK_ROW_AGG: ['sum' | 'avg', 'sum' | 'avg'][] = [
  ['avg', 'avg'], // price: avgCheck, sppPercent
  ['sum', 'sum'], // orders: sum, qty
  ['sum', 'sum'], // buyouts: sum, qty
  ['sum', 'avg'], // adv: sum, advPercent
  ['sum', 'avg'], // profit: sum, margPercent
];

// [topPlanMultiplier, botPlanMultiplier] — vary per row to produce a mix above/below 100%
const WEEK_PLAN_MULT: [number, number][] = [
  [1.05, 0.9], // price:   95% / 111%
  [0.85, 1.1], // orders:  118% / 91%
  [0.9, 1.15], // buyouts: 111% / 87%
  [1.1, 0.8], // adv:     91% / 125%
  [0.85, 1.05], // profit:  118% / 95%
];

function parseWeekNum(str: string): number {
  if (!str || str === '—' || !str.trim() || str.startsWith('Нет')) return 0;

  return parseFloat(str.replace(/[₽%\s]/g, '').replace(',', '.')) || 0;
}

function formatWeekValue(value: number, sample: string): string {
  if (value === 0) return '';

  if (sample.includes('₽')) return formatCurrencyRub(value);

  if (sample.includes('%')) return formatPercent(value / 100);

  return formatNumber(value);
}

export function computeWeekSummaries(datesData: DateData[]): WeekSummaryData[] {
  const results: WeekSummaryData[] = [];
  const numWeeks = Math.ceil(datesData.length / 7);

  for (let w = 0; w < numWeeks; w++) {
    const weekDates = datesData.slice(w * 7, (w + 1) * 7);
    const numRows = weekDates[0]?.values.length ?? 0;
    const forecast: [string, string][] = [];
    const plan: [string, string][] = [];
    const percent: [string, string][] = [];
    const percentColors: [string, string][] = [];

    for (let r = 0; r < numRows; r++) {
      const [topAgg, botAgg] = WEEK_ROW_AGG[r] ?? ['sum', 'sum'];
      let topSum = 0,
        botSum = 0,
        topCount = 0,
        botCount = 0;
      let topSample = '',
        botSample = '';

      for (const d of weekDates) {
        const [top, bot] = d.values[r] ?? ['', ''];
        const topN = parseWeekNum(top);
        const botN = parseWeekNum(bot);

        if (topN !== 0) {
          topSum += topN;
          topCount++;

          if (!topSample) topSample = top;
        }

        if (botN !== 0) {
          botSum += botN;
          botCount++;

          if (!botSample) botSample = bot;
        }
      }

      const topFact = topAgg === 'avg' ? (topCount > 0 ? topSum / topCount : 0) : topSum;
      const botFact = botAgg === 'avg' ? (botCount > 0 ? botSum / botCount : 0) : botSum;
      const [topMult, botMult] = WEEK_PLAN_MULT[r] ?? [1.2, 1.1];
      const topPlan = topFact * topMult;
      const botPlan = botFact > 0 ? botFact * botMult : 0;
      const topRatio = topPlan > 0 ? topFact / topPlan : 0;
      const botRatio = botPlan > 0 ? botFact / botPlan : 0;
      const topPct = topRatio > 0 ? Math.round(topRatio * 100) : 0;
      const botPct = botRatio > 0 ? Math.round(botRatio * 100) : 0;

      forecast.push([formatWeekValue(topFact, topSample), formatWeekValue(botFact, botSample)]);
      plan.push([formatWeekValue(topPlan, topSample), formatWeekValue(botPlan, botSample)]);
      percent.push([topPct > 0 ? `${topPct}%` : '', botPct > 0 ? `${botPct}%` : '']);
      percentColors.push([
        topRatio > 0 ? getForecastRatioColor(topRatio) : '',
        botRatio > 0 ? getForecastRatioColor(botRatio) : '',
      ]);
    }

    results.push({ plan, forecast, percent, percentColors });
  }

  return results;
}

export function fillDatesDataToEndOfMonth(
  dailyData: DailyDataItem[] = [],
  isInUnit: boolean = true,
): DateData[] {
  let year: number;
  let month: number;
  const existingDates = new Set((dailyData || []).map((item) => item.date));

  if (!dailyData || dailyData.length === 0) {
    const now = new Date();

    year = now.getFullYear();
    month = now.getMonth() + 1;
  } else {
    const firstDate = dailyData[0].date;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(firstDate)) {
      console.warn('Invalid date format:', firstDate);

      return [];
    }

    const date = new Date(`${firstDate}T00:00:00`);

    if (isNaN(date.getTime())) {
      console.warn('Invalid date:', firstDate);

      return [];
    }

    year = date.getFullYear();
    month = date.getMonth() + 1;
  }

  const lastDayOfMonth = new Date(year, month, 0).getDate();
  const newDatesData: DateData[] = [];

  for (let day = 1; day <= lastDayOfMonth; day++) {
    const dateStr = formatDateToISO(year, month, day);

    if (existingDates.has(dateStr)) {
      continue;
    }

    const emptyValues: [string, string][] = [
      EMPTY_METRIC_VALUES,
      EMPTY_METRIC_VALUES,
      EMPTY_METRIC_VALUES,
      EMPTY_METRIC_VALUES,
      isInUnit ? EMPTY_METRIC_VALUES : NOT_IN_UNIT_VALUES,
    ];

    newDatesData.push({
      date: formatDateFull(dateStr),
      headerBg: (day - 1) % 2 === 0 ? 'var(--color-gray-300)' : 'var(--color-gray-200)',
      values: emptyValues,
      colors: undefined,
    });
  }

  return newDatesData;
}

function sortDatesDataAndRecalculateHeaderBg(datesData: DateData[]): DateData[] {
  const parseDate = (dateStr: string): Date => {
    const [day, month, year] = dateStr.split('.');

    return new Date(Number(year), Number(month) - 1, Number(day));
  };

  const sorted = [...datesData].sort((a, b) => {
    const dateA = parseDate(a.date);
    const dateB = parseDate(b.date);

    return dateA.getTime() - dateB.getTime();
  });

  return sorted.map((item, index) => ({
    ...item,
    headerBg: index % 2 === 0 ? 'var(--color-gray-300)' : 'var(--color-gray-200)',
  }));
}

const getFacts = (arr?: { value: number }[], mapper?: (v: number) => number) =>
  (arr || []).map((p) => (mapper ? mapper(p.value || 0) : p.value || 0));

function formatCurrencyRubOrEmpty(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return '';

  const num = typeof value === 'string' ? Number(value) : value;

  if (!isFinite(num as number) || num === 0) return '';

  return formatCurrencyRub(num);
}

function formatNumberOrEmpty(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return '';

  const num = typeof value === 'string' ? Number(value) : value;

  if (!isFinite(num as number) || num === 0) return '';

  return formatNumber(num);
}

function formatPercentOrEmpty(
  value: number | string | null | undefined,
  fractionDigits: number = 1,
): string {
  if (value === null || value === undefined) return '';

  const num = typeof value === 'string' ? Number(value) : value;

  if (!isFinite(num as number) || num === 0) return '';

  return formatPercent(num, fractionDigits);
}

function toFiniteNumberOrNull(value: number | string): number | null {
  const num = typeof value === 'string' ? Number(value) : value;

  return Number.isFinite(num) ? num : null;
}

function formatWithSign(
  value: number | string | null | undefined,
  format: (value: number) => string,
): string {
  if (value === null || value === undefined) return format(0);

  const num = toFiniteNumberOrNull(value) ?? 0;
  const formatted = format(num);

  return num > 0 ? `+${formatted}` : formatted;
}

function formatCurrencyRubWithSign(value: number | string | null | undefined): string {
  return formatWithSign(value, formatCurrencyRub);
}

function formatNumberWithSign(value: number | string | null | undefined): string {
  return formatWithSign(value, formatNumber);
}

function formatPercentWithSign(
  value: number | string | null | undefined,
  fractionDigits: number = 2,
): string {
  return formatWithSign(value, (v) => formatPercent(v, fractionDigits));
}

export function buildPeriodData(response: ChartApiResponse | undefined): {
  chartsData: ChartData[];
  dayPlanData: MetricData[];
  monthPlanData: { values: [string, string] }[];
  monthlyForecastData: MonthlyForecastData[];
  factMonthData: { values: [string, string] }[];
  charts30: DualChartData[];
  dates30?: string[];
  week1Data: MetricData[];
  week2Data: MetricData[];
  week3Data: MetricData[];
  dynamicsData: DynamicsData[];
  datesData: DateData[];
  weekSummaryData: WeekSummaryData[];
} {
  const chartsData: ChartData[] = [];
  const dayPlanData: MetricData[] = [];
  const monthPlanData: { values: [string, string] }[] = [];
  const monthlyForecastData: MonthlyForecastData[] = [];
  const factMonthData: { values: [string, string] }[] = [];
  const week1Data: MetricData[] = [];
  const week2Data: MetricData[] = [];
  const week3Data: MetricData[] = [];
  const dynamicsData: DynamicsData[] = [];
  let datesData: DateData[] = [];
  let charts30: DualChartData[] = [];
  let dates30: string[] | undefined = undefined;

  if (!response) {
    return {
      chartsData,
      dayPlanData,
      monthPlanData,
      monthlyForecastData,
      factMonthData,
      charts30,
      dates30,
      week1Data,
      week2Data,
      week3Data,
      dynamicsData,
      datesData,
      weekSummaryData: [],
    };
  }

  const actualData = response?.actualData;
  const chartData = response?.actualData?.chartData;
  const monthData = response?.month;
  const dailyData = response?.daily;

  if (chartData && actualData && monthData) {
    const dates =
      chartData.openCardCount?.map((item: ChartDataItem) => formatDate(item.date)) || [];
    const stocksEnoughForValue =
      actualData?.stocksEnoughForWithBuyoutPercent ?? actualData?.stocksEnoughFor ?? 0;
    const stocksEnoughForTextColor = Number(stocksEnoughForValue) <= 7 ? 'var(--color-white)' : '';
    const buyoutValues = [formatNumber(actualData?.stocks), `${stocksEnoughForValue}`];

    chartsData.push(
      {
        title: 'Кликов всего',
        metricName: 'Кликов',
        chartData: chartData.openCardCount?.map((item: ChartDataItem) => item.value || 0) || [],
        labels: ['ABC Топ', 'ABC Слив'],
        values: [`${actualData.abcAnalysisTop || 0} шт`, `${actualData.abcAnalysisDrain || 0} шт`],
        valueColors: ['', ''],
        color: '#3100f6',
        chartType: ChartType.BAR,
        dates,
      },
      {
        title: 'Остатки',
        metricName: 'Остатков',
        chartData: chartData.stocks?.map((item: ChartDataItem) => item.value || 0) || [],
        labels: ['% Локал.'],
        values: [formatPercent(actualData?.localizationPercent || 0)],
        valueColors: [
          calculateLocalizationPercentColor(
            typeof actualData?.localizationPercent === 'string'
              ? Number(actualData.localizationPercent)
              : actualData?.localizationPercent || 0,
          ),
        ],
        color: '#FF9900',
        chartType: ChartType.BAR,
        dates,
      },
      {
        title: '% Выкупа',
        metricName: 'Выкупа',
        chartData:
          chartData.buyoutPercent
            ?.map((item: ChartDataItem) => item.value || 0)
            .map((val: number) => val * 100) || [],
        labels: ['Остатки', 'Хватит на'],
        values: buyoutValues,
        valueColors: ['', calculateStocksEnoughForColor(Number(stocksEnoughForValue))],
        valueTextColors: ['', stocksEnoughForTextColor],
        color: '#FF9900',
        chartType: ChartType.LINE,
        dates,
        valueType: ChartValueType.PERCENTAGE,
      },
      {
        title: 'КРРР',
        metricName: 'КРРР',
        chartData:
          chartData.krrrPercent
            ?.map((item: ChartDataItem) => item.value || 0)
            .map((val: number) => val * 100) || [],
        labels: ['КРРР'],
        values: [formatPercent(actualData?.krrrPercent || 0)],
        valueColors: [
          typeof actualData?.krrrPercent === 'number'
            ? calculateKrrrPercentColor(actualData.krrrPercent)
            : '',
        ],
        color: 'var(--color-primary-500)',
        chartType: ChartType.LINE,
        dates,
        valueType: ChartValueType.PERCENTAGE,
      },
      {
        title: 'Маржа до ДРР',
        tooltipDisable: true,
        metricName: 'Маржа',
        chartData: getFacts(chartData.margWithoutAdvPercent, (v) => v * 100),
        labels: ['Маржа до ДРР', 'Маржа с ДРР'],
        values: [
          formatPercent(actualData?.margWithoutAdvPercent ?? 0),
          formatPercent(actualData?.margWithAdvPercent ?? 0),
        ],
        valueColors: ['', ''],
        color: 'var(--color-success)',
        chartType: ChartType.LINE,
        dates,
        valueType: ChartValueType.PERCENTAGE,
      },
    );

    dayPlanData.push(
      {
        title: 'Цена',
        labels: ['Средний чек', 'СПП'],
        values: [
          formatCurrencyRubOrEmpty(monthData?.dayPlan?.price?.avgCheck),
          formatPercentOrEmpty(monthData?.dayPlan?.price?.sppPercent),
        ],
        linkButtonTitle: ['до СПП', 'с СПП'],
      },
      {
        title: 'Заказы',
        labels: ['Сумма, ₽', 'Кол-во'],
        values: [
          formatNumberOrEmpty(monthData?.dayPlan?.orders?.sum),
          formatNumberOrEmpty(monthData?.dayPlan?.orders?.quantity),
        ],
      },
      {
        title: 'Выкупы',
        labels: ['Сумма, ₽', 'Кол-во'],
        values: [
          formatNumberOrEmpty(monthData?.dayPlan?.buyouts?.sum),
          formatNumberOrEmpty(monthData?.dayPlan?.buyouts?.quantity),
        ],
        linkButtonTitle: ['Факт', 'Прогноз'],
      },
      {
        title: 'Реклама',
        labels: ['Сумма, ₽', 'ДРР'],
        values: [
          formatNumberOrEmpty(monthData?.dayPlan?.advBudget?.sum),
          formatPercentOrEmpty(monthData?.dayPlan?.advBudget?.advPercent),
        ],
        linkButtonTitle: ['Заказы', 'Выкупы'],
      },
      {
        title: 'Прибыль расчет',
        labels: ['Сумма, ₽', 'Маржа с ДРР'],
        values: [
          formatNumberOrEmpty(monthData?.dayPlan?.profit?.sum),
          formatPercentOrEmpty(monthData?.dayPlan?.profit?.margWithAdvPercent),
        ],
      },
    );

    monthPlanData.push(
      {
        values: [
          formatCurrencyRubOrEmpty(monthData?.plan?.price?.avgCheck),
          formatPercentOrEmpty(monthData?.plan?.price?.sppPercent),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.plan?.orders?.sum),
          formatNumberOrEmpty(monthData?.plan?.orders?.quantity),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.plan?.buyouts?.sum),
          formatNumberOrEmpty(monthData?.plan?.buyouts?.quantity),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.plan?.advBudget?.sum),
          formatPercentOrEmpty(monthData?.plan?.advBudget?.advPercent),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.plan?.profit?.sum),
          formatPercentOrEmpty(monthData?.plan?.profit?.margWithAdvPercent),
        ],
      },
    );

    monthlyForecastData.push(
      {
        values: [
          formatCurrencyRubOrEmpty(monthData?.forecast?.price?.avgCheck),
          formatPercentOrEmpty(monthData?.forecast?.price?.sppPercent),
        ],
        percent: [
          formatPercentOrEmpty(monthData?.forecastRatios?.price?.avgCheck, 0),
          formatPercentOrEmpty(monthData?.forecastRatios?.price?.sppPercent, 0),
        ],
        colors: [
          getForecastRatioColor(monthData?.forecastRatios?.price?.avgCheck || 0),
          getForecastRatioColor(monthData?.forecastRatios?.price?.sppPercent || 0),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.forecast?.orders?.sum),
          formatNumberOrEmpty(monthData?.forecast?.orders?.quantity),
        ],
        percent: [
          formatPercentOrEmpty(monthData?.forecastRatios?.orders?.sum, 0),
          formatPercentOrEmpty(monthData?.forecastRatios?.orders?.quantity, 0),
        ],
        colors: [
          getForecastRatioColor(monthData?.forecastRatios?.orders?.sum || 0),
          getForecastRatioColor(monthData?.forecastRatios?.orders?.quantity || 0),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.forecast?.buyouts?.sum),
          formatNumberOrEmpty(monthData?.forecast?.buyouts?.quantity),
        ],
        percent: [
          formatPercentOrEmpty(monthData?.forecastRatios?.buyouts?.sum, 0),
          formatPercentOrEmpty(monthData?.forecastRatios?.buyouts?.quantity, 0),
        ],
        colors: [
          getForecastRatioColor(monthData?.forecastRatios?.buyouts?.sum || 0),
          getForecastRatioColor(monthData?.forecastRatios?.buyouts?.quantity || 0),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.forecast?.advBudget?.sum),
          formatPercentOrEmpty(monthData?.forecast?.advBudget?.advPercent),
        ],
        percent: [
          formatPercentOrEmpty(monthData?.forecastRatios?.advBudget?.sum, 0),
          formatPercentOrEmpty(monthData?.forecastRatios?.advBudget?.advPercent, 0),
        ],
        colors: [
          getAdvForecastColor(monthData?.forecastRatios?.advBudget?.sum || 0),
          getAdvForecastColor(monthData?.forecastRatios?.advBudget?.advPercent || 0),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.forecast?.profit?.sum),
          formatPercentOrEmpty(monthData?.forecast?.profit?.margWithAdvPercent),
        ],
        percent: [
          formatPercentOrEmpty(monthData?.forecastRatios?.profit?.sum, 0),
          formatPercentOrEmpty(monthData?.forecastRatios?.profit?.margWithAdvPercent, 0),
        ],
        colors: [
          getForecastRatioColor(monthData?.forecastRatios?.profit?.sum || 0),
          getForecastRatioColor(monthData?.forecastRatios?.profit?.margWithAdvPercent || 0),
        ],
      },
    );

    factMonthData.push(
      {
        values: [
          formatCurrencyRub(monthData?.fact?.price?.avgCheck),
          formatPercent(monthData?.fact?.price?.sppPercent),
        ],
      },
      {
        values: [
          formatNumber(monthData?.fact?.orders?.sum),
          formatNumber(monthData?.fact?.orders?.quantity),
        ],
      },
      {
        values: [
          formatNumber(monthData?.fact?.buyouts?.sum),
          formatNumber(monthData?.fact?.buyouts?.quantity),
        ],
      },
      {
        values: [
          formatNumber(monthData?.fact?.advBudget?.sum),
          formatPercent(monthData?.fact?.advBudget?.advPercent),
        ],
      },
      {
        values: [
          formatNumber(monthData?.fact?.profit?.sum),
          formatPercent(monthData?.fact?.profit?.margWithAdvPercent),
        ],
      },
    );

    const mcd = monthData?.chartData as MonthChartData | undefined;

    if (mcd) {
      const baseSeries =
        mcd.ordersCount ||
        mcd.avgCheck ||
        mcd.buyoutsCount ||
        mcd.advPercent ||
        mcd.profitWithAdv ||
        [];

      dates30 = baseSeries.map((p) => formatDate(p.date));

      charts30 = [
        {
          metricName: 'Цена',
          chartData: getFacts(mcd.avgCheck),
          color: '#3100f6',
          chartType: ChartType.LINE,
          valueType: ChartValueType.CURRENCY,
        },
        {
          metricName: 'Заказов',
          chartData: getFacts(mcd.ordersCount),
          color: '#3100f6',
          chartType: ChartType.BAR,
        },
        {
          metricName: 'Выкупов',
          chartData: getFacts(mcd.buyoutsCount),
          color: '#f1aa38',
          chartType: ChartType.BAR,
        },
        {
          metricName: 'ДРР',
          chartData: getFacts(mcd.advPercent, (v) => v * 100),
          color: '#ea331f',
          chartType: ChartType.LINE,
          valueType: ChartValueType.PERCENTAGE,
        },
        {
          metricName: 'Прибыль',
          chartData: getFacts(mcd.profitWithAdv),
          color: '#327f20',
          chartType: ChartType.BAR,
        },
      ];
    }

    const pushWeek = (target: MetricData[], week: MonthMetricData | undefined) => {
      target.push(
        {
          title: 'Цена',
          labels: ['Средний чек', 'СПП'],
          values: [
            formatCurrencyRub(week?.price?.avgCheck),
            formatPercent(week?.price?.sppPercent || 0),
          ],
        },
        {
          title: 'Заказы',
          labels: ['Сумма, ₽', 'Кол-во'],
          values: [formatNumber(week?.orders?.sum), formatNumber(week?.orders?.quantity)],
        },
        {
          title: 'Выкупы',
          labels: ['Сумма, ₽', 'Кол-во'],
          values: [formatNumber(week?.buyouts?.sum), formatNumber(week?.buyouts?.quantity)],
        },
        {
          title: 'Реклама',
          labels: ['Сумма, ₽', 'ДРР'],
          values: [
            formatNumber(week?.advBudget?.sum),
            formatPercent(week?.advBudget?.advPercent || 0),
          ],
        },
        {
          title: 'Прибыль расчет',
          labels: ['Сумма, ₽', 'Маржа с ДРР'],
          values: [
            formatNumber(week?.profit?.sum),
            formatPercent(week?.profit?.margWithAdvPercent || 0),
          ],
        },
      );
    };

    pushWeek(week1Data, monthData?.week1);
    pushWeek(week2Data, monthData?.week2);
    pushWeek(week3Data, monthData?.week3);

    const dynamics: CalculatedDynamicsData | undefined = monthData?.dynamics
      ? (calculateDynamicsColors({
          price: {
            avgCheck: monthData.dynamics.price.avgCheck,
            sppPercent: monthData.dynamics.price.sppPercent,
          },
          orders: {
            sum: monthData.dynamics.orders.sum,
            quantity: monthData.dynamics.orders.quantity,
          },
          buyouts: {
            sum: monthData.dynamics.buyouts.sum,
            quantity: monthData.dynamics.buyouts.quantity,
          },
          advBudget: {
            sum: monthData.dynamics.advBudget.sum,
            advPercent: monthData.dynamics.advBudget.advPercent,
          },
          profit: {
            sum: monthData.dynamics.profit.sum,
            margWithAdvPercent: monthData.dynamics.profit.margWithAdvPercent,
          },
        }) as unknown as CalculatedDynamicsData)
      : undefined;

    dynamicsData.push(
      {
        values: [
          formatCurrencyRubWithSign(monthData?.dynamics?.price?.avgCheck || 0),
          formatPercentWithSign(monthData?.dynamics?.price?.sppPercent || 0),
        ],
        colors: [
          dynamics?.price?.avgCheck?.textColor || '',
          dynamics?.price?.sppPercent?.textColor || '',
        ],
      },
      {
        values: [
          formatNumberWithSign(monthData?.dynamics?.orders?.sum || 0),
          formatNumberWithSign(monthData?.dynamics?.orders?.quantity || 0),
        ],
        colors: [
          dynamics?.orders?.sum?.textColor || '',
          dynamics?.orders?.quantity?.textColor || '',
        ],
      },
      {
        values: [
          formatNumberWithSign(monthData?.dynamics?.buyouts?.sum || 0),
          formatNumberWithSign(monthData?.dynamics?.buyouts?.quantity || 0),
        ],
        colors: [
          dynamics?.buyouts?.sum?.textColor || '',
          dynamics?.buyouts?.quantity?.textColor || '',
        ],
      },
      {
        values: [
          formatNumberWithSign(monthData?.dynamics?.advBudget?.sum || 0),
          formatPercentWithSign(monthData?.dynamics?.advBudget?.advPercent || 0),
        ],
        colors: [
          dynamics?.advBudget?.sum?.textColor || '',
          dynamics?.advBudget?.advPercent?.textColor || '',
        ],
      },
      {
        values: [
          formatNumberWithSign(monthData?.dynamics?.profit?.sum || 0),
          formatPercentWithSign(monthData?.dynamics?.profit?.margWithAdvPercent || 0),
        ],
        colors: [
          dynamics?.profit?.sum?.textColor || '',
          dynamics?.profit?.margWithAdvPercent?.textColor || '',
        ],
      },
    );

    if (dailyData && Array.isArray(dailyData)) {
      const dayPlan = monthData?.dayPlan;

      dailyData.forEach((dayItem: DailyDataItem) => {
        const colors: [string, string][] | undefined = [
          [
            calculateDailyPlanColor(dayItem.price?.avgCheck || 0, dayPlan?.price?.avgCheck || 0),
            calculateDailyPlanColor(
              dayItem.price?.sppPercent || 0,
              dayPlan?.price?.sppPercent || 0,
            ),
          ],
          [
            calculateDailyPlanColor(dayItem.orders?.sum || 0, dayPlan?.orders?.sum || 0),
            calculateDailyPlanColor(dayItem.orders?.quantity || 0, dayPlan?.orders?.quantity || 0),
          ],
          [
            calculateDailyPlanColor(dayItem.buyouts?.sum || 0, dayPlan?.buyouts?.sum || 0),
            calculateDailyPlanColor(
              dayItem.buyouts?.quantity || 0,
              dayPlan?.buyouts?.quantity || 0,
            ),
          ],
          [
            calculateDailyPlanColorForAdv(
              dayItem.advBudget?.sum || 0,
              dayPlan?.advBudget?.sum || 0,
            ),
            calculateDailyPlanColorForAdv(
              dayItem.advBudget?.advPercent || 0,
              dayPlan?.advBudget?.advPercent || 0,
            ),
          ],
          [
            calculateDailyPlanColor(dayItem.profit?.sum || 0, dayPlan?.profit?.sum || 0),
            calculateDailyPlanColor(
              dayItem.profit?.margWithAdvPercent || 0,
              dayPlan?.profit?.margWithAdvPercent || 0,
            ),
          ],
        ];

        datesData.push({
          date: formatDateFull(dayItem.date),
          headerBg: '',
          values: [
            [
              formatCurrencyRub(dayItem.price?.avgCheck || 0),
              formatPercent(dayItem.price?.sppPercent || 0),
            ],
            [
              formatNumber(dayItem.orders?.sum || 0),
              `${formatNumber(dayItem.orders?.quantity) || 0}`,
            ],
            [
              formatNumber(dayItem.buyouts?.sum || 0),
              `${formatNumber(dayItem.buyouts?.quantity) || 0}`,
            ],
            [
              formatNumber(dayItem.advBudget?.sum || 0),
              formatPercent(dayItem.advBudget?.advPercent || 0),
            ],
            [
              formatNumber(dayItem.profit?.sum || 0),
              formatPercent(dayItem.profit?.margWithAdvPercent || 0),
            ],
          ],
          colors,
        });
      });
    }

    const missingDates = fillDatesDataToEndOfMonth(dailyData ?? [], true);

    datesData.push(...missingDates);
    datesData = sortDatesDataAndRecalculateHeaderBg(datesData);
  }

  return {
    chartsData,
    dayPlanData,
    monthPlanData,
    monthlyForecastData,
    factMonthData,
    charts30,
    dates30,
    week1Data,
    week2Data,
    week3Data,
    dynamicsData,
    datesData,
    weekSummaryData: computeWeekSummaries(datesData),
  };
}

export function buildProductData(
  product: ProductApiData | undefined,
  severitySum?: number,
  criticalityEnabled: boolean = false,
): {
  chartsData: ChartData[];
  dayPlanData: MetricData[];
  monthPlanData: { values: [string, string] }[];
  monthlyForecastData: MonthlyForecastData[];
  factMonthData: { values: [string, string] }[];
  charts30: DualChartData[];
  dates30?: string[];
  week1Data: MetricData[];
  week2Data: MetricData[];
  week3Data: MetricData[];
  dynamicsData: DynamicsData[];
  datesData: DateData[];
  weekSummaryData: WeekSummaryData[];
} {
  const chartsData: ChartData[] = [];
  const dayPlanData: MetricData[] = [];
  const monthPlanData: { values: [string, string] }[] = [];
  const monthlyForecastData: MonthlyForecastData[] = [];
  const factMonthData: { values: [string, string] }[] = [];
  const week1Data: MetricData[] = [];
  const week2Data: MetricData[] = [];
  const week3Data: MetricData[] = [];
  const dynamicsData: DynamicsData[] = [];
  let datesData: DateData[] = [];
  let charts30: DualChartData[] = [];
  let dates30: string[] | undefined = undefined;

  if (!product) {
    return {
      chartsData,
      dayPlanData,
      monthPlanData,
      monthlyForecastData,
      factMonthData,
      charts30,
      dates30,
      week1Data,
      week2Data,
      week3Data,
      dynamicsData,
      datesData,
      weekSummaryData: [],
    };
  }

  const actualData = product?.actualData;
  const chartData = product?.actualData?.chartData;
  const monthData = product?.month;
  const dailyData = product?.daily;
  const isInUnit = product?.cardData?.isInUnit ?? true;

  if (chartData && actualData && monthData) {
    const dates =
      chartData.openCardCount?.map((item: ChartDataItem) => formatDate(item.date)) || [];
    const stocksEnoughForValue =
      actualData?.stocksEnoughForWithBuyoutPercent ?? actualData?.stocksEnoughFor ?? 0;
    const stocksEnoughForTextColor = Number(stocksEnoughForValue) <= 7 ? 'var(--color-white)' : '';
    const effectiveSeverity = criticalityEnabled ? severitySum : undefined;

    chartsData.push(
      {
        title: 'Кликов всего',
        metricName: 'Кликов',
        chartData: chartData.openCardCount?.map((item: ChartDataItem) => item.value || 0) || [],
        labels: [criticalityEnabled ? 'Критичность' : 'Опасностей', 'ABC анализ'],
        values: [
          `${effectiveSeverity ?? actualData.warningsCount ?? 0}`,
          actualData.abcAnalysisCategory || '',
        ],
        valueColors: [
          calculateWarningsCountColor(effectiveSeverity ?? Number(actualData.warningsCount ?? 0)),
          getAbcAnalysisColor(actualData.abcAnalysisCategory),
        ],
        color: '#3100f6',
        chartType: ChartType.BAR,
        dates,
      },
      {
        title: 'Остатки',
        metricName: 'Остатков',
        chartData: chartData.stocks?.map((item: ChartDataItem) => item.value || 0) || [],
        labels: ['% Локал.'],
        values: [formatPercent(actualData?.localizationPercent || 0)],
        valueColors: [
          calculateLocalizationPercentColor(
            typeof actualData?.localizationPercent === 'string'
              ? Number(actualData.localizationPercent)
              : actualData?.localizationPercent || 0,
          ),
        ],
        color: '#FF9900',
        chartType: ChartType.BAR,
        dates,
      },
      {
        title: '% Выкупа',
        metricName: 'Выкупа',
        chartData:
          chartData.buyoutPercent
            ?.map((item: ChartDataItem) => item.value || 0)
            .map((val: number) => val * 100) || [],
        labels: ['Остатки', 'Хватит на'],
        values: [formatNumber(actualData?.stocks), `${stocksEnoughForValue}`],
        valueColors: ['', calculateStocksEnoughForColor(Number(stocksEnoughForValue))],
        valueTextColors: ['', stocksEnoughForTextColor],
        color: '#FF9900',
        chartType: ChartType.LINE,
        dates,
        valueType: ChartValueType.PERCENTAGE,
      },
      {
        title: 'КРРР',
        metricName: 'КРРР',
        chartData:
          chartData.krrrPercent
            ?.map((item: ChartDataItem) => item.value || 0)
            .map((val: number) => val * 100) || [],
        labels: ['КРРР'],
        values: [formatPercent(actualData?.krrrPercent || 0)],
        valueColors: [
          typeof actualData?.krrrPercent === 'number'
            ? calculateKrrrPercentColor(actualData.krrrPercent)
            : '',
        ],
        color: 'var(--color-primary-500)',
        chartType: ChartType.LINE,
        dates,
        valueType: ChartValueType.PERCENTAGE,
      },
      {
        title: 'Маржа до ДРР',
        tooltipDisable: true,
        metricName: 'Маржа',
        chartData: getFacts(chartData.margWithoutAdvPercent, (v) => v * 100),
        labels: ['Маржа до ДРР', 'Маржа с ДРР'],
        values: isInUnit
          ? [
              formatPercent(actualData?.margWithoutAdvPercent ?? 0),
              formatPercent(actualData?.margWithAdvPercent ?? 0),
            ]
          : ['Нет в Юнит', 'Нет в Юнит'],
        valueColors: ['', ''],
        color: 'var(--color-success)',
        chartType: ChartType.LINE,
        dates,
        valueType: ChartValueType.PERCENTAGE,
      },
    );

    dayPlanData.push(
      {
        title: 'Цена',
        labels: ['Средний чек', 'СПП'],
        values: [
          formatCurrencyRubOrEmpty(monthData?.dayPlan?.price?.avgCheck),
          formatPercentOrEmpty(monthData?.dayPlan?.price?.sppPercent),
        ],
        linkButtonTitle: ['до СПП', 'с СПП'],
      },
      {
        title: 'Заказы',
        labels: ['Сумма, ₽', 'Кол-во'],
        values: [
          formatNumberOrEmpty(monthData?.dayPlan?.orders?.sum),
          formatNumberOrEmpty(monthData?.dayPlan?.orders?.quantity),
        ],
      },
      {
        title: 'Выкупы',
        labels: ['Сумма, ₽', 'Кол-во'],
        values: [
          formatNumberOrEmpty(monthData?.dayPlan?.buyouts?.sum),
          formatNumberOrEmpty(monthData?.dayPlan?.buyouts?.quantity),
        ],
        linkButtonTitle: ['Факт', 'Прогноз'],
      },
      {
        title: 'Реклама',
        labels: ['Сумма, ₽', 'ДРР'],
        values: [
          formatNumberOrEmpty(monthData?.dayPlan?.advBudget?.sum),
          formatPercentOrEmpty(monthData?.dayPlan?.advBudget?.advPercent),
        ],
        linkButtonTitle: ['Выкупы', 'Заказы'],
      },
      {
        title: 'Прибыль расчет',
        labels: ['Сумма, ₽', 'Маржа с ДРР'],
        values: [
          formatNumberOrEmpty(monthData?.dayPlan?.profit?.sum),
          formatPercentOrEmpty(monthData?.dayPlan?.profit?.margWithAdvPercent),
        ],
      },
    );

    monthPlanData.push(
      {
        values: [
          formatCurrencyRubOrEmpty(monthData?.plan?.price?.avgCheck),
          formatPercentOrEmpty(monthData?.plan?.price?.sppPercent),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.plan?.orders?.sum),
          formatNumberOrEmpty(monthData?.plan?.orders?.quantity),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.plan?.buyouts?.sum),
          formatNumberOrEmpty(monthData?.plan?.buyouts?.quantity),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.plan?.advBudget?.sum),
          formatPercentOrEmpty(monthData?.plan?.advBudget?.advPercent),
        ],
      },
      {
        values: isInUnit
          ? [
              formatNumberOrEmpty(monthData?.plan?.profit?.sum),
              formatPercentOrEmpty(monthData?.plan?.profit?.margWithAdvPercent),
            ]
          : ['Нет в Юнит', 'Нет в Юнит'],
      },
    );

    monthlyForecastData.push(
      {
        values: [
          formatCurrencyRubOrEmpty(monthData?.forecast?.price?.avgCheck),
          formatPercentOrEmpty(monthData?.forecast?.price?.sppPercent),
        ],
        percent: [
          formatPercentOrEmpty(monthData?.forecastRatios?.price?.avgCheck, 0),
          formatPercentOrEmpty(monthData?.forecastRatios?.price?.sppPercent, 0),
        ],
        colors: [
          getForecastRatioColor(monthData?.forecastRatios?.price?.avgCheck || 0),
          getForecastRatioColor(monthData?.forecastRatios?.price?.sppPercent || 0),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.forecast?.orders?.sum),
          formatNumberOrEmpty(monthData?.forecast?.orders?.quantity),
        ],
        percent: [
          formatPercentOrEmpty(monthData?.forecastRatios?.orders?.sum, 0),
          formatPercentOrEmpty(monthData?.forecastRatios?.orders?.quantity, 0),
        ],
        colors: [
          getForecastRatioColor(monthData?.forecastRatios?.orders?.sum || 0),
          getForecastRatioColor(monthData?.forecastRatios?.orders?.quantity || 0),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.forecast?.buyouts?.sum),
          formatNumberOrEmpty(monthData?.forecast?.buyouts?.quantity),
        ],
        percent: [
          formatPercentOrEmpty(monthData?.forecastRatios?.buyouts?.sum, 0),
          formatPercentOrEmpty(monthData?.forecastRatios?.buyouts?.quantity, 0),
        ],
        colors: [
          getForecastRatioColor(monthData?.forecastRatios?.buyouts?.sum || 0),
          getForecastRatioColor(monthData?.forecastRatios?.buyouts?.quantity || 0),
        ],
      },
      {
        values: [
          formatNumberOrEmpty(monthData?.forecast?.advBudget?.sum),
          formatPercentOrEmpty(monthData?.forecast?.advBudget?.advPercent),
        ],
        percent: [
          formatPercentOrEmpty(monthData?.forecastRatios?.advBudget?.sum, 0),
          formatPercentOrEmpty(monthData?.forecastRatios?.advBudget?.advPercent, 0),
        ],
        colors: [
          getAdvForecastColor(monthData?.forecastRatios?.advBudget?.sum || 0),
          getAdvForecastColor(monthData?.forecastRatios?.advBudget?.advPercent || 0),
        ],
      },
      {
        values: isInUnit
          ? [
              formatNumberOrEmpty(monthData?.forecast?.profit?.sum),
              formatPercentOrEmpty(monthData?.forecast?.profit?.margWithAdvPercent),
            ]
          : ['Нет в Юнит', 'Нет в Юнит'],
        percent: isInUnit
          ? [
              formatPercentOrEmpty(monthData?.forecastRatios?.profit?.sum, 0),
              formatPercentOrEmpty(monthData?.forecastRatios?.profit?.margWithAdvPercent, 0),
            ]
          : ['Нет в Юнит', 'Нет в Юнит'],
        colors: [
          getForecastRatioColor(monthData?.forecastRatios?.profit?.sum || 0),
          getForecastRatioColor(monthData?.forecastRatios?.profit?.margWithAdvPercent || 0),
        ],
      },
    );

    factMonthData.push(
      {
        values: [
          formatCurrencyRub(monthData?.fact?.price?.avgCheck),
          formatPercent(monthData?.fact?.price?.sppPercent),
        ],
      },
      {
        values: [
          formatNumber(monthData?.fact?.orders?.sum),
          `${monthData?.fact?.orders?.quantity}`,
        ],
      },
      {
        values: [
          formatNumber(monthData?.fact?.buyouts?.sum),
          `${monthData?.fact?.buyouts?.quantity}`,
        ],
      },
      {
        values: [
          formatNumber(monthData?.fact?.advBudget?.sum),
          formatPercent(monthData?.fact?.advBudget?.advPercent),
        ],
      },
      {
        values: isInUnit
          ? [
              formatNumber(monthData?.fact?.profit?.sum),
              formatPercent(monthData?.fact?.profit?.margWithAdvPercent),
            ]
          : ['Нет в Юнит', 'Нет в Юнит'],
      },
    );

    const mcd = monthData?.chartData as MonthChartData | undefined;

    if (mcd) {
      const baseSeries =
        mcd.ordersCount ||
        mcd.sppPercent ||
        mcd.buyoutsCount ||
        mcd.advPercent ||
        mcd.profitWithAdv ||
        [];

      dates30 = baseSeries.map((p) => formatDate(p.date));

      charts30 = [
        {
          metricName: 'Цена',
          chartData: getFacts(mcd.avgCheck),
          color: '#3100f6',
          chartType: ChartType.LINE,
          valueType: ChartValueType.CURRENCY,
        },
        {
          metricName: 'Заказов',
          chartData: getFacts(mcd.ordersCount),
          color: '#3100f6',
          chartType: ChartType.BAR,
        },
        {
          metricName: 'Выкупов',
          chartData: getFacts(mcd.buyoutsCount),
          color: '#f1aa38',
          chartType: ChartType.BAR,
        },
        {
          metricName: 'ДРР',
          chartData: getFacts(mcd.advPercent, (v) => v * 100),
          color: '#ea331f',
          chartType: ChartType.LINE,
          valueType: ChartValueType.PERCENTAGE,
        },
        {
          metricName: 'Прибыль',
          chartData: getFacts(mcd.profitWithAdv),
          color: '#327f20',
          chartType: ChartType.BAR,
        },
      ];
    }

    const pushWeek = (target: MetricData[], week: MonthMetricData | undefined) => {
      target.push(
        {
          title: 'Цена',
          labels: ['Средний чек', 'СПП'],
          values: [
            formatCurrencyRub(week?.price?.avgCheck),
            formatPercent(week?.price?.sppPercent),
          ],
        },
        {
          title: 'Заказы',
          labels: ['Сумма, ₽', 'Кол-во'],
          values: [formatNumber(week?.orders?.sum), formatNumber(week?.orders?.quantity)],
        },
        {
          title: 'Выкупы',
          labels: ['Сумма, ₽', 'Кол-во'],
          values: [formatNumber(week?.buyouts?.sum), formatNumber(week?.buyouts?.quantity)],
        },
        {
          title: 'Реклама',
          labels: ['Сумма, ₽', 'ДРР'],
          values: [formatNumber(week?.advBudget?.sum), formatPercent(week?.advBudget?.advPercent)],
        },
        {
          title: 'Прибыль расчет',
          labels: ['Сумма, ₽', 'Маржа с ДРР'],
          values: isInUnit
            ? [formatNumber(week?.profit?.sum), formatPercent(week?.profit?.margWithAdvPercent)]
            : ['Нет в Юнит', 'Нет в Юнит'],
        },
      );
    };

    pushWeek(week1Data, monthData?.week1);
    pushWeek(week2Data, monthData?.week2);
    pushWeek(week3Data, monthData?.week3);

    const dynamics: CalculatedDynamicsData | undefined = monthData?.dynamics
      ? (calculateDynamicsColors({
          price: {
            avgCheck: monthData.dynamics.price.avgCheck,
            sppPercent: monthData.dynamics.price.sppPercent,
          },
          orders: {
            sum: monthData.dynamics.orders.sum,
            quantity: monthData.dynamics.orders.quantity,
          },
          buyouts: {
            sum: monthData.dynamics.buyouts.sum,
            quantity: monthData.dynamics.buyouts.quantity,
          },
          advBudget: {
            sum: monthData.dynamics.advBudget.sum,
            advPercent: monthData.dynamics.advBudget.advPercent,
          },
          profit: {
            sum: monthData.dynamics.profit.sum,
            margWithAdvPercent: monthData.dynamics.profit.margWithAdvPercent,
          },
        }) as unknown as CalculatedDynamicsData)
      : undefined;

    dynamicsData.push(
      {
        values: [
          formatCurrencyRubWithSign(monthData?.dynamics?.price?.avgCheck || 0),
          formatPercentWithSign(monthData?.dynamics?.price?.sppPercent || 0),
        ],
        colors: [
          dynamics?.price?.avgCheck?.textColor || '',
          dynamics?.price?.sppPercent?.textColor || '',
        ],
      },
      {
        values: [
          formatNumberWithSign(monthData?.dynamics?.orders?.sum || 0),
          formatNumberWithSign(monthData?.dynamics?.orders?.quantity || 0),
        ],
        colors: [
          dynamics?.orders?.sum?.textColor || '',
          dynamics?.orders?.quantity?.textColor || '',
        ],
      },
      {
        values: [
          formatNumberWithSign(monthData?.dynamics?.buyouts?.sum || 0),
          formatNumberWithSign(monthData?.dynamics?.buyouts?.quantity || 0),
        ],
        colors: [
          dynamics?.buyouts?.sum?.textColor || '',
          dynamics?.buyouts?.quantity?.textColor || '',
        ],
      },
      {
        values: [
          formatNumberWithSign(monthData?.dynamics?.advBudget?.sum || 0),
          formatPercentWithSign(monthData?.dynamics?.advBudget?.advPercent || 0),
        ],
        colors: [
          dynamics?.advBudget?.sum?.textColor || '',
          dynamics?.advBudget?.advPercent?.textColor || '',
        ],
      },
      {
        values: isInUnit
          ? [
              formatNumberWithSign(monthData?.dynamics?.profit?.sum || 0),
              formatPercentWithSign(monthData?.dynamics?.profit?.margWithAdvPercent || 0),
            ]
          : ['Нет в Юнит', 'Нет в Юнит'],
        colors: [
          dynamics?.profit?.sum?.textColor || '',
          dynamics?.profit?.margWithAdvPercent?.textColor || '',
        ],
      },
    );

    if (dailyData && Array.isArray(dailyData)) {
      const dayPlan = monthData?.dayPlan;

      dailyData.forEach((dayItem: DailyDataItem) => {
        const colors: [string, string][] | undefined = [
          [
            calculateDailyPlanColor(dayItem.price?.avgCheck || 0, dayPlan?.price?.avgCheck || 0),
            calculateDailyPlanColor(
              dayItem.price?.sppPercent || 0,
              dayPlan?.price?.sppPercent || 0,
            ),
          ],
          [
            calculateDailyPlanColor(dayItem.orders?.sum || 0, dayPlan?.orders?.sum || 0),
            calculateDailyPlanColor(dayItem.orders?.quantity || 0, dayPlan?.orders?.quantity || 0),
          ],
          [
            calculateDailyPlanColor(dayItem.buyouts?.sum || 0, dayPlan?.buyouts?.sum || 0),
            calculateDailyPlanColor(
              dayItem.buyouts?.quantity || 0,
              dayPlan?.buyouts?.quantity || 0,
            ),
          ],
          [
            calculateDailyPlanColorForAdv(
              dayItem.advBudget?.sum || 0,
              dayPlan?.advBudget?.sum || 0,
            ),
            calculateDailyPlanColorForAdv(
              dayItem.advBudget?.advPercent || 0,
              dayPlan?.advBudget?.advPercent || 0,
            ),
          ],
          isInUnit
            ? [
                calculateDailyPlanColor(dayItem.profit?.sum || 0, dayPlan?.profit?.sum || 0),
                calculateDailyPlanColor(
                  dayItem.profit?.margWithAdvPercent || 0,
                  dayPlan?.profit?.margWithAdvPercent || 0,
                ),
              ]
            : ['', ''],
        ];

        datesData.push({
          date: formatDateFull(dayItem.date),
          headerBg: '',
          values: [
            [
              formatCurrencyRub(dayItem.price?.avgCheck || 0),
              formatPercent(dayItem.price?.sppPercent || 0),
            ],
            [formatNumber(dayItem.orders?.sum || 0), `${dayItem.orders?.quantity || 0}`],
            [formatNumber(dayItem.buyouts?.sum || 0), `${dayItem.buyouts?.quantity || 0}`],
            [
              formatNumber(dayItem.advBudget?.sum || 0),
              formatPercent(dayItem.advBudget?.advPercent || 0),
            ],
            isInUnit
              ? [
                  formatNumber(dayItem.profit?.sum || 0),
                  formatPercent(dayItem.profit?.margWithAdvPercent || 0),
                ]
              : ['Нет в Юнит', 'Нет в Юнит'],
          ],
          colors,
        });
      });
    }

    const missingDates = fillDatesDataToEndOfMonth(dailyData ?? [], isInUnit);

    datesData.push(...missingDates);
    datesData = sortDatesDataAndRecalculateHeaderBg(datesData);
  }

  return {
    chartsData,
    dayPlanData,
    monthPlanData,
    monthlyForecastData,
    factMonthData,
    charts30,
    dates30,
    week1Data,
    week2Data,
    week3Data,
    dynamicsData,
    datesData,
    weekSummaryData: computeWeekSummaries(datesData),
  };
}
