import {
  ChartApiResponse,
  ChartData,
  ChartDataItem,
  ChartType,
  DateData,
  DynamicsData,
  DualChartData,
  MetricData,
  MonthChartData,
  MonthlyForecastData,
  ProductApiData,
  MonthMetricData,
  DailyDataItem,
} from '../../types';
import {formatCurrencyRub, formatNumber, formatPercent} from '@/utils/format';
import {
  calculateDynamicsColors,
  calculateForecastRatiosColors,
  calculateStocksEnoughForColor,
  calculateKrrrPercentColor,
  calculateLocalizationPercentColor,
  calculateWarningsCountColor,
} from '../../utils/colorCalculations';

function formatDate(dateStr: string): string {
  const [, month, day] = dateStr.split('-');
  return `${day}.${month}`;
}

function formatDateFull(dateStr: string): string {
  const [year, month, day] = dateStr.split('-');
  return `${day}.${month}.${year}`;
}

export function buildPeriodData(
  response: ChartApiResponse | undefined,
  considerBuyoutPercent: boolean,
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
  const datesData: DateData[] = [];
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
    };
  }

  const actualData = response?.data?.actualData;
  const chartData = response?.data?.actualData?.chartData;
  const monthData = response?.data?.month;
  const dailyData = response?.data?.daily;

  if (chartData && actualData && monthData) {
    const dates = chartData.openCardCount?.map((item: ChartDataItem) => formatDate(item.date)) || [];

    chartsData.push(
      {
        title: 'Кликов всего',
        metricName: 'Кликов',
        chartData: chartData.openCardCount?.map((item: ChartDataItem) => item.fact || 0) || [],
        labels: ['ABC Топ', 'ABC Слив'],
        values: [`${actualData.abcAnalysisTop || 0} шт`, `${actualData.abcAnalysisDrain || 0} шт`],
        valueColors: ['', ''],
        color: '#0000FF',
        chartType: ChartType.BAR,
        dates,
      },
      {
        title: 'Остатки',
        metricName: 'Остатков',
        chartData: chartData.stocks?.map((item: ChartDataItem) => item.fact || 0) || [],
        labels: ['Общий % локальных заказов'],
        values: [formatPercent(actualData?.localizationPercent?.value)],
        valueColors: [
          actualData?.localizationPercent?.color ||
          calculateLocalizationPercentColor(
            typeof actualData?.localizationPercent?.value === 'string'
              ? Number(actualData.localizationPercent.value)
              : actualData?.localizationPercent?.value || 0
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
          chartData.buyoutPercent?.map((item: ChartDataItem) => item.fact || 0).map((val: number) => val * 100) || [],
        labels: ['Остатки', 'Хватит на'],
        values: [
          `${actualData?.stocks}`,
          `${considerBuyoutPercent ? actualData?.stocksEnoughForWithBuyoutPercent?.value : actualData?.stocksEnoughFor?.value}`,
        ],
        valueColors: [
          '',
          considerBuyoutPercent
            ? calculateStocksEnoughForColor(Number(actualData?.stocksEnoughForWithBuyoutPercent?.value || 0))
            : calculateStocksEnoughForColor(Number(actualData?.stocksEnoughFor?.value || 0)),
        ],
        color: '#FF9900',
        chartType: ChartType.LINE,
        dates,
      },
      {
        title: 'КРРР',
        metricName: 'КРРР',
        chartData: chartData.krrrPercent?.map((item: ChartDataItem) => item.fact || 0).map((val: number) => val * 100) || [],
        labels: ['КРРР'],
        values: [formatPercent(actualData?.krrrPercent?.value)],
        valueColors: [
          typeof actualData?.krrrPercent?.value === 'number'
            ? calculateKrrrPercentColor(actualData.krrrPercent.value)
            : actualData?.krrrPercent?.color || '',
        ],
        color: '#762ADA',
        chartType: ChartType.LINE,
        dates,
      },
      {
        title: 'Маржа до ДРР',
        tooltipDisable: true,
        metricName: 'Маржа',
        chartData:
          chartData.margWithoutAdvPercent?.map((item: ChartDataItem) => item.fact || 0).map((val: number) => val * 100) || [],
        labels: ['Маржа до ДРР', 'Маржа с ДРР'],
        values: [
          formatNumber(actualData?.margWithoutAdvPercent),
          formatNumber(actualData?.margWithAdvPercent),
        ],
        valueColors: ['', ''],
        color: '#17C653',
        chartType: ChartType.LINE,
        dates,
      },
    );

    dayPlanData.push(
      {
        title: 'Средний чек',
        labels: ['Цена с СПП', 'СПП'],
        values: [formatCurrencyRub(monthData?.dayPlan?.price?.discountedPriceWithSpp), formatPercent(monthData?.dayPlan?.price?.sppPercent)],
      },
      {
        title: 'Заказы',
        labels: ['Сумма, ₽', 'Кол-во'],
        values: [formatCurrencyRub(monthData?.dayPlan?.orders?.sum), formatNumber(monthData?.dayPlan?.orders?.quantity)],
      },
      {
        title: 'Выкупы',
        labels: ['Сумма, ₽', 'Кол-во'],
        values: [formatCurrencyRub(monthData?.dayPlan?.buyouts?.sum), formatNumber(monthData?.dayPlan?.buyouts?.quantity)],
        linkButtonTitle: ['Факт', 'Прогноз'],
      },
      {
        title: 'Рекламный бюджет',
        labels: ['Сумма, ₽', 'ДРР'],
        values: [formatCurrencyRub(monthData?.dayPlan?.advBudget?.sum), formatPercent(monthData?.dayPlan?.advBudget?.advPercent)],
        linkButtonTitle: ['от Выкупов', 'от Заказов'],
      },
      {
        title: 'Прибыль расчет',
        labels: ['Сумма, ₽', 'Маржа с ДРР'],
        values: [formatCurrencyRub(monthData?.dayPlan?.profit?.sum), formatPercent(monthData?.dayPlan?.profit?.margWithAdvPercent)],
      },
    );

    monthPlanData.push(
      { values: [formatCurrencyRub(monthData?.plan?.price?.discountedPriceWithSpp), formatPercent(monthData?.plan?.price?.sppPercent)] },
      { values: [formatCurrencyRub(monthData?.plan?.orders?.sum), formatNumber(monthData?.plan?.orders?.quantity)] },
      { values: [formatCurrencyRub(monthData?.plan?.buyouts?.sum), formatNumber(monthData?.plan?.buyouts?.quantity)] },
      { values: [formatCurrencyRub(monthData?.plan?.advBudget?.sum), formatPercent(monthData?.plan?.advBudget?.advPercent)] },
      { values: [formatCurrencyRub(monthData?.plan?.profit?.sum), formatPercent(monthData?.plan?.profit?.margWithAdvPercent)] },
    );

    const forecastRatios = monthData?.plan && monthData?.forecast
      ? calculateForecastRatiosColors(monthData.plan, monthData.forecast)
      : monthData?.forecastRatios;

    monthlyForecastData.push(
      {
        values: [formatCurrencyRub(monthData?.forecast?.price?.discountedPriceWithSpp), formatPercent(monthData?.forecast?.price?.sppPercent)],
        percent: [
          formatPercent(monthData?.forecastRatios?.price?.discountedPriceWithSpp?.value),
          formatPercent(monthData?.forecastRatios?.price?.sppPercent?.value),
        ],
        colors: [forecastRatios?.price?.discountedPriceWithSpp?.textColor || '', forecastRatios?.price?.sppPercent?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.forecast?.orders?.sum), formatNumber(monthData?.forecast?.orders?.quantity)],
        percent: [
          formatPercent(monthData?.forecastRatios?.orders?.sum?.value),
          formatPercent(monthData?.forecastRatios?.orders?.quantity?.value),
        ],
        colors: [forecastRatios?.orders?.sum?.textColor || '', forecastRatios?.orders?.quantity?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.forecast?.buyouts?.sum), formatNumber(monthData?.forecast?.buyouts?.quantity)],
        percent: [
          formatPercent(monthData?.forecastRatios?.buyouts?.sum?.value),
          formatPercent(monthData?.forecastRatios?.buyouts?.quantity?.value),
        ],
        colors: [forecastRatios?.buyouts?.sum?.textColor || '', forecastRatios?.buyouts?.quantity?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.forecast?.advBudget?.sum), formatPercent(monthData?.forecast?.advBudget?.advPercent)],
        percent: [
          formatPercent(monthData?.forecastRatios?.advBudget?.sum?.value),
          formatPercent(monthData?.forecastRatios?.advBudget?.advPercent?.value),
        ],
        colors: [forecastRatios?.advBudget?.sum?.textColor || '', forecastRatios?.advBudget?.advPercent?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.forecast?.profit?.sum), formatPercent(monthData?.forecast?.profit?.margWithAdvPercent)],
        percent: [
          formatPercent(monthData?.forecastRatios?.profit?.sum?.value),
          formatPercent(monthData?.forecastRatios?.profit?.margWithAdvPercent?.value),
        ],
        colors: [forecastRatios?.profit?.sum?.textColor || '', forecastRatios?.profit?.margWithAdvPercent?.textColor || ''],
      },
    );

    factMonthData.push(
      { values: [formatCurrencyRub(monthData?.fact?.price?.discountedPriceWithSpp), formatPercent(monthData?.fact?.price?.sppPercent)] },
      { values: [formatCurrencyRub(monthData?.fact?.orders?.sum), formatNumber(monthData?.fact?.orders?.quantity)] },
      { values: [formatCurrencyRub(monthData?.fact?.buyouts?.sum), formatNumber(monthData?.fact?.buyouts?.quantity)] },
      { values: [formatCurrencyRub(monthData?.fact?.advBudget?.sum), formatPercent(monthData?.fact?.advBudget?.advPercent)] },
      { values: [formatCurrencyRub(monthData?.fact?.profit?.sum), formatPercent(monthData?.fact?.profit?.margWithAdvPercent)] },
    );

    const mcd = monthData?.chartData as MonthChartData | undefined;
    if (mcd) {
      const baseSeries =
        mcd.ordersCount || mcd.discountedPriceWithSpp || mcd.buyoutsCount || mcd.advPercent || mcd.profitWithAdv || [];
      dates30 = baseSeries.map((p) => formatDate(p.date));

      const getFacts = (arr?: { fact: number }[], mapper?: (v: number) => number) =>
        (arr || []).map((p) => (mapper ? mapper(p.fact || 0) : p.fact || 0));
      const getPlans = (arr?: { plan?: number }[]) => (arr || []).map((p) => p.plan ?? 0);

      charts30 = [
        { metricName: 'Средний чек', chartData: getFacts(mcd.discountedPriceWithSpp), color: '#0000FF', chartType: ChartType.LINE },
        {
          metricName: 'Заказов',
          chartData: getFacts(mcd.ordersCount),
          color: '#78829D',
          chartType: ChartType.BAR,
          secondaryData: getPlans(mcd.ordersCount),
          secondaryMetricName: 'План',
          secondaryColor: '#0000FF',
        },
        {
          metricName: 'Выкупов',
          chartData: getFacts(mcd.buyoutsCount),
          color: '#78829D',
          chartType: ChartType.BAR,
          secondaryData: getPlans(mcd.buyoutsCount),
          secondaryMetricName: 'План',
          secondaryColor: '#FF956E',
        },
        { metricName: 'ДРР', chartData: getFacts(mcd.advPercent, (v) => v * 100), color: '#E60E11', chartType: ChartType.LINE },
        {
          metricName: 'Прибыль',
          chartData: getFacts(mcd.profitWithAdv),
          color: '#78829D',
          chartType: ChartType.BAR,
          secondaryData: getPlans(mcd.profitWithAdv),
          secondaryMetricName: 'План',
          secondaryColor: '#44CD72',
        },
      ];
    }

  const pushWeek = (
    target: MetricData[],
    week: MonthMetricData | undefined,
  ) => {
    target.push(
      { title: 'Средний чек', labels: ['Цена с СПП', 'СПП'], values: [formatCurrencyRub(week?.price?.discountedPriceWithSpp), formatPercent(week?.price?.sppPercent || 0)] },
      { title: 'Заказы', labels: ['Сумма, ₽', 'Кол-во'], values: [formatCurrencyRub(week?.orders?.sum), formatNumber(week?.orders?.quantity)] },
      { title: 'Выкупы', labels: ['Сумма, ₽', 'Кол-во'], values: [formatCurrencyRub(week?.buyouts?.sum), formatNumber(week?.buyouts?.quantity)] },
      { title: 'Рекламный бюджет', labels: ['Сумма, ₽', 'ДРР'], values: [formatCurrencyRub(week?.advBudget?.sum), formatPercent(week?.advBudget?.advPercent || 0)] },
      { title: 'Прибыль расчет', labels: ['Сумма, ₽', 'Маржа с ДРР'], values: [formatCurrencyRub(week?.profit?.sum), formatPercent(week?.profit?.margWithAdvPercent || 0)] },
    );
  };

    pushWeek(week1Data, monthData?.week1);
    pushWeek(week2Data, monthData?.week2);
    pushWeek(week3Data, monthData?.week3);

    const dynamics = monthData?.dynamics
      ? calculateDynamicsColors({
          price: {
            discountedPriceWithSpp: monthData.dynamics.price.discountedPriceWithSpp.value,
            sppPercent: monthData.dynamics.price.sppPercent.value,
          },
          orders: {
            sum: monthData.dynamics.orders.sum.value,
            quantity: monthData.dynamics.orders.quantity.value,
          },
          buyouts: {
            sum: monthData.dynamics.buyouts.sum.value,
            quantity: monthData.dynamics.buyouts.quantity.value,
          },
          advBudget: {
            sum: monthData.dynamics.advBudget.sum.value,
            advPercent: monthData.dynamics.advBudget.advPercent.value,
          },
          profit: {
            sum: monthData.dynamics.profit.sum.value,
            margWithAdvPercent: monthData.dynamics.profit.margWithAdvPercent.value,
          },
        })
      : monthData?.dynamics;

    dynamicsData.push(
      {
        values: [formatCurrencyRub(monthData?.dynamics?.price?.discountedPriceWithSpp?.value), formatPercent(monthData?.dynamics?.price?.sppPercent?.value)],
        colors: [dynamics?.price?.discountedPriceWithSpp?.textColor || '', dynamics?.price?.sppPercent?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.dynamics?.orders?.sum?.value), formatNumber(monthData?.dynamics?.orders?.quantity?.value)],
        colors: [dynamics?.orders?.sum?.textColor || '', dynamics?.orders?.quantity?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.dynamics?.buyouts?.sum?.value), formatNumber(monthData?.dynamics?.buyouts?.quantity?.value)],
        colors: [dynamics?.buyouts?.sum?.textColor || '', dynamics?.buyouts?.quantity?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.dynamics?.advBudget?.sum?.value), formatPercent(monthData?.dynamics?.advBudget?.advPercent?.value)],
        colors: [dynamics?.advBudget?.sum?.textColor || '', dynamics?.advBudget?.advPercent?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.dynamics?.profit?.sum?.value), formatPercent(monthData?.dynamics?.profit?.margWithAdvPercent?.value)],
        colors: [dynamics?.profit?.sum?.textColor || '', dynamics?.profit?.margWithAdvPercent?.textColor || ''],
      },
    );

    if (dailyData && Array.isArray(dailyData)) {
      dailyData.forEach((dayItem: DailyDataItem, index: number) => {
        datesData.push({
          date: formatDateFull(dayItem.date),
          headerBg: index % 2 === 0 ? '#DBDFE9' : '#F1F1F4',
          values: [
            [formatCurrencyRub(dayItem.price?.discountedPriceWithSpp?.value || 0), formatPercent(dayItem.price?.sppPercent?.value || 0)],
            [formatCurrencyRub(dayItem.orders?.sum?.value || 0), `${formatNumber(dayItem.orders?.quantity?.value) || 0}`],
            [formatCurrencyRub(dayItem.buyouts?.sum?.value || 0), `${formatNumber(dayItem.buyouts?.quantity?.value) || 0}`],
            [formatCurrencyRub(dayItem.advBudget?.sum?.value || 0), formatPercent(dayItem.advBudget?.advPercent?.value || 0)],
            [formatCurrencyRub(dayItem.profit?.sum?.value || 0), formatPercent(dayItem.profit?.margWithAdvPercent?.value || 0)],
          ],
        });
      });
    }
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
  };
}

export function buildProductData(
  product: ProductApiData | undefined,
  considerBuyoutPercent: boolean,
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
  const datesData: DateData[] = [];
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
    };
  }

  const actualData = product?.actualData;
  const chartData = product?.actualData?.chartData;
  const monthData = product?.month;
  const dailyData = product?.daily;

  if (chartData && actualData && monthData) {
    const dates = chartData.openCardCount?.map((item: ChartDataItem) => formatDate(item.date)) || [];

    chartsData.push(
      {
        title: 'Кликов всего',
        metricName: 'Кликов',
        chartData: chartData.openCardCount?.map((item: ChartDataItem) => item.fact || 0) || [],
        labels: ['Опасностей', 'ABC анализ'],
        values: [`${actualData.warningsCount.value || 0}`, actualData.abcAnalysisCategory || ''],
        valueColors: [
          actualData.warningsCount.color ||
          calculateWarningsCountColor(Number(actualData.warningsCount.value || 0)),
          '',
        ],
        color: '#0000FF',
        chartType: ChartType.BAR,
        dates,
      },
      {
        title: 'Остатки',
        metricName: 'Остатков',
        chartData: chartData.stocks?.map((item: ChartDataItem) => item.fact || 0) || [],
        labels: ['Общий % локальных заказов'],
        values: [formatPercent(actualData?.localizationPercent?.value)],
        valueColors: [
          actualData?.localizationPercent?.color ||
          calculateLocalizationPercentColor(
            typeof actualData?.localizationPercent?.value === 'string'
              ? Number(actualData.localizationPercent.value)
              : actualData?.localizationPercent?.value || 0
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
          chartData.buyoutPercent?.map((item: ChartDataItem) => item.fact || 0).map((val: number) => val * 100) || [],
        labels: ['Остатки', 'Хватит на'],
        values: [
          `${actualData?.stocks}`,
          `${considerBuyoutPercent ? actualData?.stocksEnoughForWithBuyoutPercent?.value : actualData?.stocksEnoughFor?.value}`,
        ],
        valueColors: [
          '',
          considerBuyoutPercent
            ? actualData?.stocksEnoughForWithBuyoutPercent?.color ||
              calculateStocksEnoughForColor(Number(actualData?.stocksEnoughForWithBuyoutPercent?.value || 0))
            : actualData?.stocksEnoughFor?.color ||
              calculateStocksEnoughForColor(Number(actualData?.stocksEnoughFor?.value || 0)),
        ],
        color: '#FF9900',
        chartType: ChartType.LINE,
        dates,
      },
      {
        title: 'КРРР',
        metricName: 'КРРР',
        chartData: chartData.krrrPercent?.map((item: ChartDataItem) => item.fact || 0).map((val: number) => val * 100) || [],
        labels: ['КРРР'],
        values: [formatPercent(actualData?.krrrPercent?.value)],
        valueColors: [
          actualData?.krrrPercent?.color ||
          (typeof actualData?.krrrPercent?.value === 'number'
            ? calculateKrrrPercentColor(actualData.krrrPercent.value)
            : ''),
        ],
        color: '#762ADA',
        chartType: ChartType.LINE,
        dates,
      },
      {
        title: 'Маржа до ДРР',
        tooltipDisable: true,
        metricName: 'Маржа',
        chartData:
          chartData.margWithoutAdvPercent?.map((item: ChartDataItem) => item.fact || 0).map((val: number) => val * 100) || [],
        labels: ['Маржа до ДРР', 'Маржа с ДРР'],
        values: [
          formatPercent(actualData?.margWithoutAdvPercent),
          formatPercent(actualData?.margWithAdvPercent),
        ],
        valueColors: ['', ''],
        color: '#17C653',
        chartType: ChartType.LINE,
        dates,
      },
    );

    dayPlanData.push(
      {
        title: 'Средний чек',
        labels: ['Цена с СПП', 'СПП'],
        values: [formatCurrencyRub(monthData?.dayPlan?.price?.discountedPriceWithSpp), formatPercent(monthData?.dayPlan?.price?.sppPercent)],
      },
      {
        title: 'Заказы',
        labels: ['Сумма, ₽', 'Кол-во'],
        values: [formatCurrencyRub(monthData?.dayPlan?.orders?.sum), `${monthData?.dayPlan?.orders?.quantity}`],
      },
      {
        title: 'Выкупы',
        labels: ['Сумма, ₽', 'Кол-во'],
        values: [formatCurrencyRub(monthData?.dayPlan?.buyouts?.sum), `${monthData?.dayPlan?.buyouts?.quantity}`],
        linkButtonTitle: ['Факт', 'Прогноз'],
      },
      {
        title: 'Рекламный бюджет',
        labels: ['Сумма, ₽', 'ДРР'],
        values: [formatCurrencyRub(monthData?.dayPlan?.advBudget?.sum), formatPercent(monthData?.dayPlan?.advBudget?.advPercent)],
        linkButtonTitle: ['от Выкупов', 'от Заказов'],
      },
      {
        title: 'Прибыль расчет',
        labels: ['Сумма, ₽', 'Маржа с ДРР'],
        values: [formatCurrencyRub(monthData?.dayPlan?.profit?.sum), formatPercent(monthData?.dayPlan?.profit?.margWithAdvPercent)],
      },
    );

    monthPlanData.push(
      { values: [formatCurrencyRub(monthData?.plan?.price?.discountedPriceWithSpp), formatPercent(monthData?.plan?.price?.sppPercent)] },
      { values: [formatCurrencyRub(monthData?.plan?.orders?.sum), formatNumber(monthData?.plan?.orders?.quantity)] },
      { values: [formatCurrencyRub(monthData?.plan?.buyouts?.sum), formatNumber(monthData?.plan?.buyouts?.quantity)] },
      { values: [formatCurrencyRub(monthData?.plan?.advBudget?.sum), formatPercent(monthData?.plan?.advBudget?.advPercent)] },
      { values: [formatCurrencyRub(monthData?.plan?.profit?.sum), formatPercent(monthData?.plan?.profit?.margWithAdvPercent)] },
    );

    const forecastRatios = monthData?.plan && monthData?.forecast
      ? calculateForecastRatiosColors(monthData.plan, monthData.forecast)
      : monthData?.forecastRatios;

    monthlyForecastData.push(
      {
        values: [formatCurrencyRub(monthData?.forecast?.price?.discountedPriceWithSpp), formatPercent(monthData?.forecast?.price?.sppPercent)],
        percent: [
          formatPercent(monthData?.forecastRatios?.price?.discountedPriceWithSpp?.value),
          formatPercent(monthData?.forecastRatios?.price?.sppPercent?.value),
        ],
        colors: [forecastRatios?.price?.discountedPriceWithSpp?.textColor || '', forecastRatios?.price?.sppPercent?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.forecast?.orders?.sum), formatNumber(monthData?.forecast?.orders?.quantity)],
        percent: [
          formatPercent(monthData?.forecastRatios?.orders?.sum?.value),
          formatPercent(monthData?.forecastRatios?.orders?.quantity?.value),
        ],
        colors: [forecastRatios?.orders?.sum?.textColor || '', forecastRatios?.orders?.quantity?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.forecast?.buyouts?.sum), formatNumber(monthData?.forecast?.buyouts?.quantity)],
        percent: [
          formatPercent(monthData?.forecastRatios?.buyouts?.sum?.value),
          formatPercent(monthData?.forecastRatios?.buyouts?.quantity?.value),
        ],
        colors: [forecastRatios?.buyouts?.sum?.textColor || '', forecastRatios?.buyouts?.quantity?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.forecast?.advBudget?.sum), formatPercent(monthData?.forecast?.advBudget?.advPercent)],
        percent: [
          formatPercent(monthData?.forecastRatios?.advBudget?.sum?.value),
          formatPercent(monthData?.forecastRatios?.advBudget?.advPercent?.value),
        ],
        colors: [forecastRatios?.advBudget?.sum?.textColor || '', forecastRatios?.advBudget?.advPercent?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.forecast?.profit?.sum), formatPercent(monthData?.forecast?.profit?.margWithAdvPercent)],
        percent: [
          formatPercent(monthData?.forecastRatios?.profit?.sum?.value),
          formatPercent(monthData?.forecastRatios?.profit?.margWithAdvPercent?.value),
        ],
        colors: [forecastRatios?.profit?.sum?.textColor || '', forecastRatios?.profit?.margWithAdvPercent?.textColor || ''],
      },
    );

    factMonthData.push(
      { values: [formatCurrencyRub(monthData?.fact?.price?.discountedPriceWithSpp), formatPercent(monthData?.fact?.price?.sppPercent)] },
      { values: [formatCurrencyRub(monthData?.fact?.orders?.sum), `${monthData?.fact?.orders?.quantity}`] },
      { values: [formatCurrencyRub(monthData?.fact?.buyouts?.sum), `${monthData?.fact?.buyouts?.quantity}`] },
      { values: [formatCurrencyRub(monthData?.fact?.advBudget?.sum), formatPercent(monthData?.fact?.advBudget?.advPercent)] },
      { values: [formatCurrencyRub(monthData?.fact?.profit?.sum), formatPercent(monthData?.fact?.profit?.margWithAdvPercent)] },
    );

    const mcd = monthData?.chartData as MonthChartData | undefined;
    if (mcd) {
      const baseSeries =
        mcd.ordersCount || mcd.discountedPriceWithSpp || mcd.buyoutsCount || mcd.advPercent || mcd.profitWithAdv || [];
      dates30 = baseSeries.map((p) => formatDate(p.date));

      const getFacts = (arr?: { fact: number }[], mapper?: (v: number) => number) =>
        (arr || []).map((p) => (mapper ? mapper(p.fact || 0) : p.fact || 0));
      const getPlans = (arr?: { plan?: number }[]) => (arr || []).map((p) => p.plan ?? 0);

      charts30 = [
        { metricName: 'Средний чек', chartData: getFacts(mcd.discountedPriceWithSpp), color: '#0000FF', chartType: ChartType.LINE },
        {
          metricName: 'Заказов',
          chartData: getFacts(mcd.ordersCount),
          color: '#78829D',
          chartType: ChartType.BAR,
          secondaryData: getPlans(mcd.ordersCount),
          secondaryMetricName: 'План',
          secondaryColor: '#0000FF',
        },
        {
          metricName: 'Выкупов',
          chartData: getFacts(mcd.buyoutsCount),
          color: '#78829D',
          chartType: ChartType.BAR,
          secondaryData: getPlans(mcd.buyoutsCount),
          secondaryMetricName: 'План',
          secondaryColor: '#FF956E',
        },
        { metricName: 'ДРР', chartData: getFacts(mcd.advPercent, (v) => v * 100), color: '#E60E11', chartType: ChartType.LINE },
        {
          metricName: 'Прибыль',
          chartData: getFacts(mcd.profitWithAdv),
          color: '#78829D',
          chartType: ChartType.BAR,
          secondaryData: getPlans(mcd.profitWithAdv),
          secondaryMetricName: 'План',
          secondaryColor: '#44CD72',
        },
      ];
    }

  const pushWeek = (
    target: MetricData[],
    week: MonthMetricData | undefined,
  ) => {
    target.push(
      { title: 'Средний чек', labels: ['Цена с СПП', 'СПП'], values: [formatCurrencyRub(week?.price?.discountedPriceWithSpp), formatPercent(week?.price?.sppPercent)] },
      { title: 'Заказы', labels: ['Сумма, ₽', 'Кол-во'], values: [formatCurrencyRub(week?.orders?.sum), formatNumber(week?.orders?.quantity)] },
      { title: 'Выкупы', labels: ['Сумма, ₽', 'Кол-во'], values: [formatCurrencyRub(week?.buyouts?.sum), formatNumber(week?.buyouts?.quantity)] },
      { title: 'Рекламный бюджет', labels: ['Сумма, ₽', 'ДРР'], values: [formatCurrencyRub(week?.advBudget?.sum), formatPercent(week?.advBudget?.advPercent)] },
      { title: 'Прибыль расчет', labels: ['Сумма, ₽', 'Маржа с ДРР'], values: [formatCurrencyRub(week?.profit?.sum), formatPercent(week?.profit?.margWithAdvPercent)] },
    );
  };

    pushWeek(week1Data, monthData?.week1);
    pushWeek(week2Data, monthData?.week2);
    pushWeek(week3Data, monthData?.week3);

    const dynamics = monthData?.dynamics
      ? calculateDynamicsColors({
          price: {
            discountedPriceWithSpp: monthData.dynamics.price.discountedPriceWithSpp.value,
            sppPercent: monthData.dynamics.price.sppPercent.value,
          },
          orders: {
            sum: monthData.dynamics.orders.sum.value,
            quantity: monthData.dynamics.orders.quantity.value,
          },
          buyouts: {
            sum: monthData.dynamics.buyouts.sum.value,
            quantity: monthData.dynamics.buyouts.quantity.value,
          },
          advBudget: {
            sum: monthData.dynamics.advBudget.sum.value,
            advPercent: monthData.dynamics.advBudget.advPercent.value,
          },
          profit: {
            sum: monthData.dynamics.profit.sum.value,
            margWithAdvPercent: monthData.dynamics.profit.margWithAdvPercent.value,
          },
        })
      : monthData?.dynamics;

    dynamicsData.push(
      {
        values: [formatCurrencyRub(monthData?.dynamics?.price?.discountedPriceWithSpp?.value), formatPercent(monthData?.dynamics?.price?.sppPercent?.value)],
        colors: [dynamics?.price?.discountedPriceWithSpp?.textColor || '', dynamics?.price?.sppPercent?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.dynamics?.orders?.sum?.value), `${monthData?.dynamics?.orders?.quantity?.value}`],
        colors: [dynamics?.orders?.sum?.textColor || '', dynamics?.orders?.quantity?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.dynamics?.buyouts?.sum?.value), `${monthData?.dynamics?.buyouts?.quantity?.value}`],
        colors: [dynamics?.buyouts?.sum?.textColor || '', dynamics?.buyouts?.quantity?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.dynamics?.advBudget?.sum?.value), formatPercent(monthData?.dynamics?.advBudget?.advPercent?.value)],
        colors: [dynamics?.advBudget?.sum?.textColor || '', dynamics?.advBudget?.advPercent?.textColor || ''],
      },
      {
        values: [formatCurrencyRub(monthData?.dynamics?.profit?.sum?.value), formatPercent(monthData?.dynamics?.profit?.margWithAdvPercent?.value)],
        colors: [dynamics?.profit?.sum?.textColor || '', dynamics?.profit?.margWithAdvPercent?.textColor || ''],
      },
    );

    if (dailyData && Array.isArray(dailyData)) {
      dailyData.forEach((dayItem: DailyDataItem, index: number) => {
        datesData.push({
          date: formatDateFull(dayItem.date),
          headerBg: index % 2 === 0 ? '#DBDFE9' : '#F1F1F4',
          values: [
            [formatCurrencyRub(dayItem.price?.discountedPriceWithSpp?.value || 0), formatPercent(dayItem.price?.sppPercent?.value || 0)],
            [formatCurrencyRub(dayItem.orders?.sum?.value || 0), `${dayItem.orders?.quantity?.value || 0}`],
            [formatCurrencyRub(dayItem.buyouts?.sum?.value || 0), `${dayItem.buyouts?.quantity?.value || 0}`],
            [formatCurrencyRub(dayItem.advBudget?.sum?.value || 0), formatPercent(dayItem.advBudget?.advPercent?.value)],
            [formatCurrencyRub(dayItem.profit?.sum?.value || 0), formatPercent(dayItem.profit?.margWithAdvPercent?.value)],
          ],
        });
      });
    }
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
  };
}
