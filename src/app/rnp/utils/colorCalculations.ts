import {
  getDynamicsColor,
  getAdvDynamicsColor,
  getForecastRatioColor,
  getAdvForecastRatioColor,
  getDailyColor,
  getAdvDailyColor,
  getStocksEnoughForColor,
  getKrrrPercentColor,
  getLocalizationPercentColor,
  getWarningsCountColor,
} from '../consts/colorSchemes';
import { MonthMetricData, MonthDynamicsData, MonthForecastRatios, DailyDataItem } from '../types';

export function calculateDynamicsColors(dynamics: {
  price: { discountedPriceWithSpp: number; sppPercent: number };
  orders: { sum: number; quantity: number };
  buyouts: { sum: number; quantity: number };
  advBudget: { sum: number; advPercent: number };
  profit: { sum: number; margWithAdvPercent: number };
}): MonthDynamicsData {
  return {
    price: {
      discountedPriceWithSpp: {
        value: dynamics.price.discountedPriceWithSpp,
        textColor: getDynamicsColor(dynamics.price.discountedPriceWithSpp),
      },
      sppPercent: {
        value: dynamics.price.sppPercent,
        textColor: getDynamicsColor(dynamics.price.sppPercent),
      },
    },
    orders: {
      sum: {
        value: dynamics.orders.sum,
        textColor: getDynamicsColor(dynamics.orders.sum),
      },
      quantity: {
        value: dynamics.orders.quantity,
        textColor: getDynamicsColor(dynamics.orders.quantity),
      },
    },
    buyouts: {
      sum: {
        value: dynamics.buyouts.sum,
        textColor: getDynamicsColor(dynamics.buyouts.sum),
      },
      quantity: {
        value: dynamics.buyouts.quantity,
        textColor: getDynamicsColor(dynamics.buyouts.quantity),
      },
    },
    advBudget: {
      sum: {
        value: dynamics.advBudget.sum,
        textColor: getAdvDynamicsColor(dynamics.advBudget.sum),
      },
      advPercent: {
        value: dynamics.advBudget.advPercent,
        textColor: getAdvDynamicsColor(dynamics.advBudget.advPercent),
      },
    },
    profit: {
      sum: {
        value: dynamics.profit.sum,
        textColor: getDynamicsColor(dynamics.profit.sum),
      },
      margWithAdvPercent: {
        value: dynamics.profit.margWithAdvPercent,
        textColor: getDynamicsColor(dynamics.profit.margWithAdvPercent),
      },
    },
  };
}

export function calculateForecastRatiosColors(
  plan: MonthMetricData,
  forecast: MonthMetricData,
): MonthForecastRatios {
  const calcRatio = (planValue: number, forecastValue: number): number => {
    if (forecastValue === 0) return 0;
    return planValue / forecastValue;
  };

  return {
    price: {
      discountedPriceWithSpp: {
        value: calcRatio(plan.price.discountedPriceWithSpp, forecast.price.discountedPriceWithSpp),
        textColor: getForecastRatioColor(calcRatio(plan.price.discountedPriceWithSpp, forecast.price.discountedPriceWithSpp)),
      },
      sppPercent: {
        value: calcRatio(plan.price.sppPercent, forecast.price.sppPercent),
        textColor: getForecastRatioColor(calcRatio(plan.price.sppPercent, forecast.price.sppPercent)),
      },
    },
    orders: {
      sum: {
        value: calcRatio(plan.orders.sum, forecast.orders.sum),
        textColor: getForecastRatioColor(calcRatio(plan.orders.sum, forecast.orders.sum)),
      },
      quantity: {
        value: calcRatio(plan.orders.quantity, forecast.orders.quantity),
        textColor: getForecastRatioColor(calcRatio(plan.orders.quantity, forecast.orders.quantity)),
      },
    },
    buyouts: {
      sum: {
        value: calcRatio(plan.buyouts.sum, forecast.buyouts.sum),
        textColor: getForecastRatioColor(calcRatio(plan.buyouts.sum, forecast.buyouts.sum)),
      },
      quantity: {
        value: calcRatio(plan.buyouts.quantity, forecast.buyouts.quantity),
        textColor: getForecastRatioColor(calcRatio(plan.buyouts.quantity, forecast.buyouts.quantity)),
      },
    },
    advBudget: {
      sum: {
        value: calcRatio(plan.advBudget.sum, forecast.advBudget.sum),
        textColor: getAdvForecastRatioColor(calcRatio(plan.advBudget.sum, forecast.advBudget.sum)),
      },
      advPercent: {
        value: calcRatio(plan.advBudget.advPercent, forecast.advBudget.advPercent),
        textColor: getAdvForecastRatioColor(calcRatio(plan.advBudget.advPercent, forecast.advBudget.advPercent)),
      },
    },
    profit: {
      sum: {
        value: calcRatio(plan.profit.sum, forecast.profit.sum),
        textColor: getForecastRatioColor(calcRatio(plan.profit.sum, forecast.profit.sum)),
      },
      margWithAdvPercent: {
        value: calcRatio(plan.profit.margWithAdvPercent, forecast.profit.margWithAdvPercent),
        textColor: getForecastRatioColor(calcRatio(plan.profit.margWithAdvPercent, forecast.profit.margWithAdvPercent)),
      },
    },
  };
}

export function calculateDailyColors(
  fact: MonthMetricData,
  plan: MonthMetricData,
): Omit<DailyDataItem, 'date'> {
  return {
    price: {
      discountedPriceWithSpp: {
        value: fact.price.discountedPriceWithSpp,
        color: getDailyColor(fact.price.discountedPriceWithSpp, plan.price.discountedPriceWithSpp),
      },
      sppPercent: {
        value: fact.price.sppPercent,
        color: getDailyColor(fact.price.sppPercent, plan.price.sppPercent),
      },
    },
    orders: {
      sum: {
        value: fact.orders.sum,
        color: getDailyColor(fact.orders.sum, plan.orders.sum),
      },
      quantity: {
        value: fact.orders.quantity,
        color: getDailyColor(fact.orders.quantity, plan.orders.quantity),
      },
    },
    buyouts: {
      sum: {
        value: fact.buyouts.sum,
        color: getDailyColor(fact.buyouts.sum, plan.buyouts.sum),
      },
      quantity: {
        value: fact.buyouts.quantity,
        color: getDailyColor(fact.buyouts.quantity, plan.buyouts.quantity),
      },
    },
    advBudget: {
      sum: {
        value: fact.advBudget.sum,
        color: getAdvDailyColor(fact.advBudget.sum, plan.advBudget.sum),
      },
      advPercent: {
        value: fact.advBudget.advPercent,
        color: getAdvDailyColor(fact.advBudget.advPercent, plan.advBudget.advPercent),
      },
    },
    profit: {
      sum: {
        value: fact.profit.sum,
        color: getDailyColor(fact.profit.sum, plan.profit.sum),
      },
      margWithAdvPercent: {
        value: fact.profit.margWithAdvPercent,
        color: getDailyColor(fact.profit.margWithAdvPercent, plan.profit.margWithAdvPercent),
      },
    },
  };
}

export function calculateStocksEnoughForColor(value: number): string {
  return getStocksEnoughForColor(value);
}

export function calculateKrrrPercentColor(value: number): string {
  return getKrrrPercentColor(value);
}

export function calculateLocalizationPercentColor(value: number): string {
  return getLocalizationPercentColor(value);
}

export function calculateWarningsCountColor(value: number): string {
  return getWarningsCountColor(value);
}

