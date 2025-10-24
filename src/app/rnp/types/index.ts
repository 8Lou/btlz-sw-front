export interface CheckboxStates {
  considerBuyoutPercent: boolean;
  showByDays: boolean;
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
}

export enum ChartType {
  BAR = 'bar',
  LINE = 'line'
}

export interface ChartData {
  chartType: ChartType;
  title: string;
  metricName: string;
  chartData: number[];
  labels: string[];
  values: string[];
  valueColors?: string[];
  color: string;
}

export interface DualChartData {
  metricName: string;
  chartData: number[];
  color: string;
  chartType: ChartType;
  secondaryData?: number[];
  secondaryMetricName?: string;
  secondaryColor?: string;
}

export interface ForecastData {
  title: string;
  values: [string, string][];
}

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
