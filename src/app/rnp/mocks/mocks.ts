import {
  ChartType,
  DualChartData,
  MonthlyForecastData,
  MetricData,
  ChartData,
} from '@/app/rnp/types';

export const mockClicksData: ChartData[] = [
  {
    title: 'Кликов всего',
    metricName: 'Кликов',
    chartData: Array(31).fill(0),
    labels: ['ABC Топ', 'ABC Слив'],
    values: ['0 шт', '0 шт'],
    valueColors: ['', ''],
    valueTextColors: ['', ''],
    color: '',
    chartType: ChartType.BAR,
  },
  {
    title: 'Остатки',
    metricName: 'Остатков',
    chartData: Array(31).fill(0),
    labels: ['% Локал.'],
    values: ['0%'],
    valueColors: [''],
    valueTextColors: [''],
    color: '',
    chartType: ChartType.BAR,
  },
  {
    title: '% Выкупа',
    metricName: 'Выкупа',
    chartData: Array(31).fill(0),
    labels: ['Остатки', 'Хватит на'],
    values: ['0', '0'],
    valueColors: ['', ''],
    valueTextColors: ['', ''],
    color: '',
    chartType: ChartType.LINE,
  },
  {
    title: 'КРРР',
    metricName: 'КРРР',
    chartData: Array(31).fill(0),
    labels: ['КРРР'],
    values: ['0%'],
    valueColors: [''],
    valueTextColors: [''],
    color: '',
    chartType: ChartType.LINE,
  },
  {
    title: 'Маржа до ДРР',
    metricName: 'Маржа',
    chartData: Array(31).fill(0),
    labels: ['Маржа до ДРР', 'Маржа с ДРР'],
    values: ['0%', '0%'],
    valueColors: ['', ''],
    valueTextColors: ['', ''],
    color: '',
    chartType: ChartType.LINE,
  },
];

export const mockMetricsData: MetricData[] = [
  {
    title: 'Цена',
    labels: ['Средний чек', 'СПП'],
    values: ['0 ₽', '0%'],
    linkButtonTitle: ['до СПП', 'с СПП'],
  },
  {
    title: 'Заказы',
    labels: ['Сумма, ₽', 'Кол-во'],
    values: ['0 ₽', '0'],
  },
  {
    title: 'Выкупы',
    labels: ['Сумма, ₽', 'Кол-во'],
    values: ['0 ₽', '0'],
    linkButtonTitle: ['Факт', 'Прогноз'],
  },
  {
    title: 'Реклама',
    labels: ['Сумма, ₽', 'ДРР'],
    values: ['0 ₽', '0%'],
    linkButtonTitle: ['Заказы', 'Выкупы'],
  },
  {
    title: 'Прибыль расчет',
    labels: ['Сумма, ₽', 'Маржа с ДРР'],
    values: ['0 ₽', '0%'],
  },
];

export const mockMonthPlanData: { values: [string, string] }[] = mockMetricsData.map((m) => ({
  values: m.values,
}));

export const mockMonthlyForecastData: MonthlyForecastData[] = [
  {
    values: ['0 ₽', '0%'],
    percent: ['0%', '0%'],
    colors: ['', ''],
  },
  {
    values: ['0 ₽', '0'],
    percent: ['0%', '0%'],
    colors: ['', ''],
  },
  {
    values: ['0 ₽', '0'],
    percent: ['0%', '0%'],
    colors: ['', ''],
  },
  {
    values: ['0 ₽', '0%'],
    percent: ['0%', '0%'],
    colors: ['', ''],
  },
  {
    values: ['0 ₽', '0%'],
    percent: ['0%', '0%'],
    colors: ['', ''],
  },
];

export const mockChartFor30days: DualChartData[] = [
  {
    metricName: 'Кликов',
    chartData: Array(31).fill(0),
    color: '',
    chartType: ChartType.LINE,
  },
  {
    metricName: 'Остатков',
    chartData: Array(31).fill(0),
    color: '',
    chartType: ChartType.BAR,
    secondaryData: Array(31).fill(0),
    secondaryMetricName: 'Продаж',
    secondaryColor: '',
  },
  {
    metricName: 'Выкупа',
    chartData: Array(31).fill(0),
    color: '',
    chartType: ChartType.BAR,
    secondaryData: Array(31).fill(0),
    secondaryMetricName: 'Возвратов',
    secondaryColor: '',
  },
  {
    metricName: 'КРРР',
    chartData: Array(31).fill(0),
    color: '',
    chartType: ChartType.LINE,
  },
  {
    metricName: 'Маржа',
    chartData: Array(31).fill(0),
    color: '',
    chartType: ChartType.BAR,
    secondaryData: Array(31).fill(0),
    secondaryMetricName: 'Прибыль',
    secondaryColor: '',
  },
];
