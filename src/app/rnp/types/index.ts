export interface CheckboxStates {
  showActualDataCharts: boolean;
}

export interface MetricData {
  title: string;
  labels: [string, string];
  values: [string, string];
  linkButtonTitle?: [string, string];
}

export interface DateData {
  date: string;
  headerBg: string;
  values: [string, string][];
  colors?: [string, string][];
}

export enum ChartType {
  BAR = 'bar',
  LINE = 'line'
}

export enum BuyoutType {
  FACT = 'fact',
  EXPECTED = 'expected',
}

export enum DrrType {
  ORDERS = 'orders',
  BUYOUTS = 'buyouts',
}

export enum CheckType {
  WITH_SPP = 'withSpp',
  WITHOUT_SPP = 'withoutSpp',
}

export enum ChartValueType {
  PERCENTAGE = 'percentage',
  CURRENCY = 'currency',
  DEFAULT = 'default',
}

export interface ChartData {
  chartType: ChartType;
  title: string;
  tooltipDisable?: boolean;
  metricName: string;
  chartData: number[];
  dates?: string[];
  labels: string[];
  values: string[];
  valueColors?: string[];
  valueTextColors?: string[];
  color: string;
  valueType?: ChartValueType;
}

export interface DualChartData {
  metricName: string;
  chartData: number[];
  color: string;
  chartType: ChartType;
  valueType?: ChartValueType,
  secondaryData?: number[];
  secondaryMetricName?: string;
  secondaryColor?: string;
}

export interface ForecastData {
  title: string;
  values: [string, string][];
}

export type MonthData = { values: [string, string] };

export interface WarningData {
  title: string;
  description: string;
  type: 'warning' | 'error' | 'info';
}

export interface TaskData {
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
}

export interface ActionData {
  title: string;
  description: string;
  type: 'button' | 'link';
  href?: string;
  onClick?: () => void;
}

export interface ProductData {
  id: string;
  name: string;
  image?: string;
  metrics: MetricData[];
  charts: ChartData[];
  forecast: ForecastData;
  warnings: WarningData[];
  tasks: TaskData[];
  actions: ActionData[];
}

export interface PeriodData {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  metrics: MetricData[];
  charts: ChartData[];
  forecast: ForecastData;
}

export interface FilterValues {
  title: string;
  value: string;
}

export interface Filter {
  type: string;
  label: string;
  values: FilterValues[];
}

export interface Ordering {
  type: string;
  label: string;
}

export interface AvailableMonth {
  month: number;
  year: number;
}

export interface MonthlyForecastData {
  values: [string, string];
  percent: [string, string];
  colors: [string, string];
}

export interface DynamicsData {
  values: [string, string];
  colors: [string, string];
}

export interface ChartDataItem {
  date: string;
  value: number;
}

export type MonthChartData = {
  avgCheck?: { date: string; value: number }[];
  ordersCount?: { date: string; value: number }[];
  buyoutsCount?: { date: string; value: number }[];
  advPercent?: { date: string; value: number }[];
  profitWithAdv?: { date: string; value: number }[];
  sppPercent?: { date: string; value: number }[];
};

export interface MonthMetricData {
  price: {
    avgCheck: number;
    sppPercent: number;
  };
  orders: {
    quantity: number;
    sum: number;
  };
  buyouts: {
    quantity: number;
    sum: number;
  };
  advBudget: {
    advPercent: number;
    sum: number;
  };
  profit: {
    margWithAdvPercent: number;
    sum: number;
  };
}

export interface MonthForecastRatios {
  price: {
    avgCheck: number;
    sppPercent: number;
  };
  orders: {
    quantity: number;
    sum: number;
  };
  buyouts: {
    quantity: number;
    sum: number;
  };
  advBudget: {
    advPercent: number;
    sum: number;
  };
  profit: {
    margWithAdvPercent: number;
    sum: number;
  };
}

export interface MonthDynamicsData {
  price: {
    avgCheck: number;
    sppPercent: number;
  };
  orders: {
    quantity: number;
    sum: number;
  };
  buyouts: {
    quantity: number;
    sum: number;
  };
  advBudget: {
    advPercent: number;
    sum: number;
  };
  profit: {
    margWithAdvPercent: number;
    sum: number;
  };
}

export interface CalculatedForecastRatios {
  price: {
    avgCheck: {
      value: number;
      textColor: string;
    };
    sppPercent: {
      value: number;
      textColor: string;
    };
  };
  orders: {
    quantity: {
      value: number;
      textColor: string;
    };
    sum: {
      value: number;
      textColor: string;
    };
  };
  buyouts: {
    quantity: {
      value: number;
      textColor: string;
    };
    sum: {
      value: number;
      textColor: string;
    };
  };
  advBudget: {
    advPercent: {
      value: number;
      textColor: string;
    };
    sum: {
      value: number;
      textColor: string;
    };
  };
  profit: {
    margWithAdvPercent: {
      value: number;
      textColor: string;
    };
    sum: {
      value: number;
      textColor: string;
    };
  };
}

export interface CalculatedDynamicsData {
  price: {
    avgCheck: {
      value: number;
      textColor: string;
    };
    sppPercent: {
      value: number;
      textColor: string;
    };
  };
  orders: {
    quantity: {
      value: number;
      textColor: string;
    };
    sum: {
      value: number;
      textColor: string;
    };
  };
  buyouts: {
    quantity: {
      value: number;
      textColor: string;
    };
    sum: {
      value: number;
      textColor: string;
    };
  };
  advBudget: {
    advPercent: {
      value: number;
      textColor: string;
    };
    sum: {
      value: number;
      textColor: string;
    };
  };
  profit: {
    margWithAdvPercent: {
      value: number;
      textColor: string;
    };
    sum: {
      value: number;
      textColor: string;
    };
  };
}

export interface DailyDataItem {
  date: string;
  price: {
    avgCheck: number;
    sppPercent: number;
  };
  orders: {
    quantity: number;
    sum: number;
  };
  buyouts: {
    quantity: number;
    sum: number;
  };
  advBudget: {
    advPercent: number;
    sum: number;
  };
  profit: {
    margWithAdvPercent: number;
    sum: number;
  };
  actionLog?: string[];
}

export interface ChartApiResponse {
  actualData: {
    chartData: {
      openCardCount?: ChartDataItem[];
      stocks?: ChartDataItem[];
      buyoutPercent?: ChartDataItem[];
      krrrPercent?: ChartDataItem[];
      margWithoutAdvPercent?: ChartDataItem[];
    };
    abcAnalysisTop: number;
    abcAnalysisDrain: number;
    localizationPercent: number;
    stocks: number;
    stocksEnoughFor: {
      value: number;
      color: string;
    };
    stocksEnoughForWithBuyoutPercent: {
      value: number;
      color: string;
    };
    krrrPercent: number;
    margWithoutAdvPercent: number;
    margWithAdvPercent: number;
  };
  month: {
    dayPlan: MonthMetricData;
    plan: MonthMetricData;
    forecast: MonthMetricData;
    forecastRatios: MonthForecastRatios;
    fact: MonthMetricData;
    week1: MonthMetricData;
    week2: MonthMetricData;
    week3: MonthMetricData;
    dynamics: MonthDynamicsData;
    chartData?: MonthChartData;
  };
  daily: DailyDataItem[];
}

export interface PeriodMetricsTableProps {
  sid: string;
  setSid: (sid: string) => void;
  checkboxStates: CheckboxStates;
  onCheckboxChange: (key: keyof CheckboxStates) => (checked: boolean) => void;
  filters?: Filter[];
  orderings?: Ordering[];
  availableMonths?: AvailableMonth[];
  isLoadingFilters?: boolean;
  hasErrorFilters?: boolean;
  workspaceId?: number;
  onDatesDataChange?: (data: DateData[]) => void;
  onFiltersDataChange?: (data: import('@/app/rnp/components').RnpFiltersData | null) => void;
}

interface ProductActualData {
  chartData: {
    openCardCount?: ChartDataItem[];
    stocks?: ChartDataItem[];
    buyoutPercent?: ChartDataItem[];
    krrrPercent?: ChartDataItem[];
    margWithoutAdvPercent?: ChartDataItem[];
  };
  warningsCount: number;
  abcAnalysisCategory: string;
  localizationPercent: number;
  stocks: number;
  stocksEnoughFor: {
    value: number;
    color: string;
  };
  stocksEnoughForWithBuyoutPercent: {
    value: number;
    color: string;
  };
  krrrPercent: number;
  margWithoutAdvPercent: number;
  margWithAdvPercent: number;
}

export interface ProductApiData {
  nmId: number;
  cardData: {
    imageUrl: string;
    avgPrice: number;
    avgPriceWithSpp: number;
    organicPercent: number;
    advSearchPercent: number;
    advPolkiPercent: number;
    advExternalPercent: number;
    title: string;
    vendorCode: string;
    tags: string[];
    isInUnit: boolean;
  };
  actualData: ProductActualData;
  month: {
    dayPlan: MonthMetricData;
    plan: MonthMetricData;
    forecast: MonthMetricData;
    forecastRatios: MonthForecastRatios;
    fact: MonthMetricData;
    week1: MonthMetricData;
    week2: MonthMetricData;
    week3: MonthMetricData;
    dynamics: MonthDynamicsData;
    chartData?: MonthChartData;
  };
  daily: DailyDataItem[];
  warnings: Array<{ problem: string; indicator: string }>;
  actionPlan: Array<{
    hypothesis: string;
    date_from: string;
    date_to: string;
    staff: string;
  }>;
}

export interface ApiTaskItem {
  hypothesis: string;
  date_from: string;
  date_to: string;
  staff: string;
  indicator: string;
}


