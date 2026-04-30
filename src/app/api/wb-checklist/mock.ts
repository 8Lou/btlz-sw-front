import type {
  ChecklistDay,
  ChecklistResponse,
  GradientValue,
} from '@/app/checklist/[id]/model/checklist.types';

const gv = (value: number, gradientValue = 0.5): GradientValue => ({
  value: Number(value.toFixed(2)),
  gradientValue,
});

function buildMockDay(index: number, total: number, date: string): ChecklistDay {
  const t = total <= 1 ? 0 : index / (total - 1);

  const cpcAutoVal = Number((4 - t * 3).toFixed(2));
  const cpcRsAutoVal = Number((0.5 + t * 4.5).toFixed(2));
  const cpcManualVal = Number((4.5 - t * 2.8).toFixed(2));
  const cpcRsManualVal = Number((0.45 + t * 4.2).toFixed(2));
  const cpcSearchAutoVal = Number((cpcAutoVal * (0.3 + t * 1)).toFixed(2));
  const cpcSearchManualVal = Number((cpcManualVal * (0.35 + t * 0.95)).toFixed(2));

  const viewsAuto = 12000;
  const viewsManual = 5000;
  const viewsRsAuto = 8000;
  const viewsSearchAuto = 3500;
  const viewsRsManual = 2500;
  const viewsSearchManual = 3200;

  const clicksAutoVal = 420 + Math.round(t * 2180);
  const clicksManualVal = 310 + Math.round(t * 1740);
  const clicksRsAutoVal = 380 + Math.round((1 - t) * 2120);
  const clicksSearchAutoVal = 90 + Math.round(t * 580);
  const clicksRsManualVal = 260 + Math.round(t * 1540);
  const clicksSearchManualVal = 70 + Math.round((1 - t) * 520);

  const ctrAuto = Number((clicksAutoVal / viewsAuto).toFixed(4));
  const ctrManual = Number((clicksManualVal / viewsManual).toFixed(4));
  const ctrRsAuto = Number((clicksRsAutoVal / viewsRsAuto).toFixed(4));
  const ctrSearchAuto = Number((clicksSearchAutoVal / viewsSearchAuto).toFixed(4));
  const ctrRsManual = Number((clicksRsManualVal / viewsRsManual).toFixed(4));
  const ctrSearchManual = Number((clicksSearchManualVal / viewsSearchManual).toFixed(4));

  const advSumAuto = Number((clicksAutoVal * cpcAutoVal).toFixed(2));
  const advSumManual = Number((clicksManualVal * cpcManualVal).toFixed(2));
  const advSumRsAuto = Number((clicksRsAutoVal * cpcRsAutoVal).toFixed(2));
  const advSumSearchAuto = Number((clicksSearchAutoVal * cpcSearchAutoVal).toFixed(2));
  const advSumRsManual = Number((clicksRsManualVal * cpcRsManualVal).toFixed(2));
  const advSumSearchManual = Number((clicksSearchManualVal * cpcSearchManualVal).toFixed(2));

  const cpmAutoVal = Number(((advSumAuto / viewsAuto) * 1000).toFixed(2));
  const cpmManualVal = Number(((advSumManual / viewsManual) * 1000).toFixed(2));
  const cpmRsAutoVal = Number(((advSumRsAuto / viewsRsAuto) * 1000).toFixed(2));
  const cpmSearchAutoVal = Number(((advSumSearchAuto / viewsSearchAuto) * 1000).toFixed(2));
  const cpmRsManualVal = Number(((advSumRsManual / viewsRsManual) * 1000).toFixed(2));
  const cpmSearchManualVal = Number(((advSumSearchManual / viewsSearchManual) * 1000).toFixed(2));

  const clicksPpcVal = 200 + Math.round(t * 400);
  const cpcPpcVal = Number((1.1 + t * 1.8).toFixed(2));
  const advSumPpc = index % 3 === 0 ? 0 : Number((clicksPpcVal * cpcPpcVal).toFixed(2));
  const advSumTotal = Number((advSumAuto + advSumManual + advSumPpc).toFixed(2));
  const externalCosts = Math.round(1500 + t * 5500);
  const promoCountVal = Math.round(5 + t * 35);
  const promoTotalCostVal = Math.round(2_000 + t * 18_000);
  const ordersBuyoutsCountFactVal = Math.round(60 + t * 490);
  const ordersCountCanceledFactVal = Math.round(3 + t * 30);
  const ordersCountReturnedFactVal = Math.round(2 + t * 26);
  const buyoutPercentMonthVal = Number((0.22 + t * 0.58).toFixed(4));
  const buyoutPercentDayVal = Number((0.12 + t * 0.46).toFixed(4));
  const ordersBuyoutsSumRubVal = Math.round(18_000 + t * 350_000);
  const ordersBuyoutsCountVal = Math.round(50 + t * 450);
  const ordersSumRubCanceledVal = Math.round(900 + t * 25_000);
  const ordersCountCanceledVal = Math.round(2 + t * 28);
  const ordersSumRubReturnedVal = Math.round(700 + t * 20_000);
  const ordersCountReturnedVal = Math.round(1 + t * 25);

  const day = {
    date,
    viewsAuto,
    clicksAuto: gv(clicksAutoVal),
    advSumAuto,
    ctrAuto,
    ctrAutoSubjectDiff: Number((0.01 + (t - 0.5) * 0.02).toFixed(4)),
    cpcAuto: gv(cpcAutoVal),
    cpmAuto: gv(cpmAutoVal),
    viewsManual,
    clicksManual: gv(clicksManualVal),
    advSumManual,
    ctrManual,
    ctrManualSubjectDiff: Number((0.008 + (t - 0.5) * 0.015).toFixed(4)),
    cpcManual: gv(cpcManualVal),
    cpmManual: gv(cpmManualVal),
    viewsPpc: 600,
    clicksPpc: gv(clicksPpcVal),
    advSumPpc,
    ctrPpc: advSumPpc === 0 ? 0 : Number((clicksPpcVal / 600).toFixed(4)),
    ctrPpcSubjectDiff: Number((0.004 + (t - 0.5) * 0.012).toFixed(4)),
    cpcPpc: gv(cpcPpcVal),
    cpmPpc: gv(Number(((advSumPpc / 600) * 1000).toFixed(2))),
    viewsRsAuto,
    viewsSearchAuto,
    clicksRsAuto: gv(clicksRsAutoVal),
    clicksSearchAuto: gv(clicksSearchAutoVal),
    advSumSearchAuto,
    cpcSearchAuto: gv(cpcSearchAutoVal),
    ctrSearchAuto,
    ctrSearchAutoSubjectDiff: Number((0.005 + (t - 0.5) * 0.02).toFixed(4)),
    cpmSearchAuto: gv(cpmSearchAutoVal),
    viewsRsManual,
    viewsSearchManual,
    clicksRsManual: gv(clicksRsManualVal),
    clicksSearchManual: gv(clicksSearchManualVal),
    advSumSearchManual,
    cpcSearchManual: gv(cpcSearchManualVal),
    ctrSearchManual,
    ctrSearchManualSubjectDiff: Number((0.006 + (t - 0.5) * 0.018).toFixed(4)),
    cpmSearchManual: gv(cpmSearchManualVal),
    advSumRsAuto,
    cpcRsAuto: gv(cpcRsAutoVal),
    ctrRsAuto,
    ctrRsAutoSubjectDiff: Number((-0.012 + (t - 0.5) * 0.03).toFixed(4)),
    cpmRsAuto: gv(cpmRsAutoVal),
    advSumRsManual,
    cpcRsManual: gv(cpcRsManualVal),
    ctrRsManual,
    ctrRsManualSubjectDiff: Number((0.002 + (t - 0.5) * 0.01).toFixed(4)),
    cpmRsManual: gv(cpmRsManualVal),
    // TODO: `profit_plan` / `profit_plan_complete_perc` пока без бэка, заложены в модель.
    profit_plan: Number((9800 + t * 7200).toFixed(2)),
    profit_plan_complete_perc: Number((0.38 + t * 0.48).toFixed(4)),
    // TODO: пока что не понятно какие поля должны быть для группы "Отложенные"
    conversionsDeferredCount: gv(Math.round(40 + t * 320)),
    conversionsDeferredSum: gv(Math.round(8000 + t * 120_000)),
    conversionsDeferredPercent: gv(Number((0.04 + t * 0.35).toFixed(4))),
    addToCartCount: gv(Math.round(25 + t * 210)),
    avgPrice: gv(Math.round(500 + t * 3400)),
    cardPrice: gv(Math.round(450 + t * 3200)),
    unitExpenses: gv(Math.round(120 + t * 900)),
    addToCartConversion: gv(Number((0.08 + t * 0.42).toFixed(4))),
    ordersSumRub: gv(Math.round(12_000 + t * 180_000)),
    ordersCount: gv(Math.round(30 + t * 400)),
    orderPrice: gv(Math.round(380 + t * 2800)),
    cartToOrderConversion: gv(Number((0.12 + t * 0.45).toFixed(4))),
    openCardCountJam: gv(Math.round(130 + t * 650)),
    organicPercent: gv(Number((0.22 + t * 0.53).toFixed(4))),
    openCardCount: gv(Math.round(400 + t * 2400)),
    openCardDynamic: Number((-0.12 + t * 0.34).toFixed(4)),
    avgPosition: Number((98 - t * 72).toFixed(2)),
    searchPositionsCube: [],
    advSum: advSumTotal,
    externalCosts,
    externalSources: 'marketplace',
    advPercent: gv(Number((0.14 + t * 0.31).toFixed(4))),
    inWayToClient: Math.round(15 + t * 75),
    inWayFromClient: Math.round(7 + t * 55),
    returnsPlan: Math.round(4 + t * 28),
    stocksTotal: gv(Math.round(250 + t * 1800)),
    stocksRub: Math.round(180_000 + t * 1_950_000),
    returnsPlanRub: Math.round(4_200 + t * 41_000),
    allStocksRub: gv(Math.round(210_000 + t * 2_120_000)),
    ordersDyn: gv(Number((-0.08 + t * 0.4).toFixed(4))),
    stocksEnoughFor: gv(Number((3.5 + t * 21).toFixed(2))),
    stocksEnoughForWithBuyoutPerc: gv(Number((2.7 + t * 18).toFixed(2))),
    valuationCount: gv(Math.round(80 + t * 780)),
    cardRating: Number((4.2 + t * 0.7).toFixed(2)),
    stocks: Math.round(90 + t * 910),
    stocksSizes: {},
    localization: gv(Number((0.54 + t * 0.41).toFixed(4))),
    ordersCountTotalCentral: Math.round(10 + t * 120),
    localizationPercentCentral: gv(Number((0.52 + t * 0.28).toFixed(4))),
    ordersCountTotalNorthwest: Math.round(7 + t * 90),
    localizationPercentNorthwest: gv(Number((0.48 + t * 0.3).toFixed(4))),
    ordersCountTotalSouthCaucasus: Math.round(5 + t * 70),
    localizationPercentSouthCaucasus: gv(Number((0.45 + t * 0.32).toFixed(4))),
    ordersCountTotalVolga: Math.round(6 + t * 85),
    localizationPercentVolga: gv(Number((0.5 + t * 0.27).toFixed(4))),
    ordersCountTotalFareast: Math.round(3 + t * 50),
    localizationPercentFareast: gv(Number((0.42 + t * 0.35).toFixed(4))),
    ordersCountTotalUral: Math.round(4 + t * 65),
    localizationPercentUral: gv(Number((0.47 + t * 0.3).toFixed(4))),
    promoSum: Math.round(11_000 + t * 145_000),
    promoCount: gv(promoCountVal),
    promoTotalCost: gv(promoTotalCostVal),
    clickToOrderConversion: gv(Number((0.006 + t * 0.07).toFixed(4))),

    buyoutPercentMonth: buyoutPercentMonthVal,
    buyoutPercentDay: buyoutPercentDayVal,
    ordersBuyoutsSumRub: ordersBuyoutsSumRubVal,
    ordersBuyoutsCount: gv(ordersBuyoutsCountVal),
    ordersSumRubCanceled: ordersSumRubCanceledVal,
    ordersCountCanceled: gv(ordersCountCanceledVal),
    ordersSumRubReturned: ordersSumRubReturnedVal,
    ordersCountReturned: gv(ordersCountReturnedVal),

    ordersBuyoutsSumRubFact: Math.round(22_000 + t * 390_000),
    ordersBuyoutsCountFact: gv(ordersBuyoutsCountFactVal),
    ordersSumRubCanceledFact: Math.round(1_200 + t * 29_000),
    ordersCountCanceledFact: gv(ordersCountCanceledFactVal),
    ordersSumRubReturnedFact: Math.round(900 + t * 26_000),
    ordersCountReturnedFact: gv(ordersCountReturnedFactVal),
    entryPoints: {
      orderPricePolki: gv(0),
      orderPriceSearch: gv(0),
      cartPricePolki: gv(0),
      cartPriceSearch: gv(0),
    },
  } satisfies ChecklistDay;

  return day;
}

function generateDays(count: number): ChecklistDay[] {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date('2026-03-17');
    date.setDate(date.getDate() - i);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return buildMockDay(i, count, `${yyyy}-${mm}-${dd}`);
  });
}

export const CHECKLIST_MOCK: ChecklistResponse = {
  general: {
    imageUrl: 'https://basket-10.wbbasket.ru/vol1/part1/1234567/',
    nmId: '172251761',
    title: 'Трусы',
    category: 'Категория',
    vendorCode: 'ABC-123',
    brand: 'FCCF',
    cabinetName: 'FC Cabinet',
  },
  conversion: {
    ctrAutoSubject: 0.0134,
    clickToCartAutoSubject: 0.0381,
    ctrSearchSubject: 0.0245,
    clickToCartSearchSubject: 0.0679,
    clickToCartSubject: 0.0412,
    cartToOrderSubject: 0.1713,
    clickToOrderSubject: 0.0071,
    buyoutPercentSubject: 0.8243,
    cardRatingSubject: 4.6,
  },
  maxValues: {
    maxDrr: 0.16,
    maxCpc: 9.47,
    maxCpm: 0.26,
    maxOrderPrice: 162.18,
    maxCartPrice: 62,
  },
  summary: {
    viewsAuto: 275248,
    clicksAuto: 18519,
    ctrAuto: 0.0673,
    cpcAuto: 1.49,
    cpmAuto: 100,
    advSumAuto: 27525.88,
    viewsRsAuto: 273723,
    clicksRsAuto: 18384,
    ctrRsAuto: 0.0671,
    cpcRsAuto: 1.49,
    cpmRsAuto: 99.96,
    advSumRsAuto: 27362.35,
    viewsSearchAuto: 1525,
    clicksSearchAuto: 135,
    ctrSearchAuto: 0.0885,
    cpcSearchAuto: 1.21,
    cpmSearchAuto: 107.23,
    advSumSearchAuto: 163.53,
    viewsManual: 6156,
    clicksManual: 604,
    ctrManual: 0.0981,
    cpcManual: 11,
    cpmManual: 1079.34,
    advSumManual: 6644.41,
    viewsRsManual: 16,
    clicksRsManual: 0,
    ctrRsManual: 0,
    cpcRsManual: null,
    cpmRsManual: 226.88,
    advSumRsManual: 3.63,
    viewsSearchManual: 6140,
    clicksSearchManual: 604,
    ctrSearchManual: 0.0983,
    cpcSearchManual: 10.99,
    cpmSearchManual: 1081.56,
    advSumSearchManual: 6640.78,
    // TODO: оба поля на данный момент отсутствуют на бэке, но уже заложены в модель данных
    profit_plan: 185400,
    profit_plan_complete_perc: 0.824,
    viewsPpc: 0,
    clicksPpc: 0,
    ctrPpc: null,
    cpcPpc: null,
    cpmPpc: null,
    advSumPpc: 0,
    // TODO: пока что не понятно какие поля должны быть для группы "Отложенные"
    conversionsDeferredCount: 2800,
    conversionsDeferredSum: 486_000,
    conversionsDeferredPercent: 0.142,
    addToCartCount: 1950,
    cardPrice: 12_800,
    addToCartConversion: 0.198,
    ordersSumRub: 1_250_000,
    ordersCount: 4200,
    orderPrice: 9800,
    cartToOrderConversion: 0.31,
    clickToOrderConversion: 0.052,
    promoSum: 1_560_000,
    promoCount: 3200,
    promoTotalCost: 280_000,
    ordersBuyoutsSumRubFact: 980_000,
    ordersBuyoutsCountFact: 3100,
    ordersSumRubCanceledFact: 42_000,
    ordersCountCanceledFact: 180,
    ordersSumRubReturnedFact: 38_000,
    ordersCountReturnedFact: 95,
  },
  days: generateDays(14),
};
