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

  return {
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
    conversionsDeferredCount: Math.round(40 + t * 320),
    conversionsDeferredSum: Math.round(8000 + t * 120_000),
    conversionsDeferredPercent: Number((0.04 + t * 0.35).toFixed(4)),
    addToCartCount: Math.round(25 + t * 210),
    cardPrice: Math.round(450 + t * 3200),
    addToCartConversion: Number((0.08 + t * 0.42).toFixed(4)),
    ordersSumRub: Math.round(12_000 + t * 180_000),
    ordersCount: Math.round(30 + t * 400),
    orderPrice: Math.round(380 + t * 2800),
    cartToOrderConversion: Number((0.12 + t * 0.45).toFixed(4)),
  };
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
  },
  days: generateDays(14),
};
