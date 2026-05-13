// TEMP: имитирует ответ бэка для design-preview.
// После интеграции с API файл удаляется, данные приходят в формате
// EntryPointsRow / EntryPointsProductGroup из реального эндпоинта.
import type {
  AdPercentState,
  EntryPointsProductGroup,
  EntryPointsRow,
  EntryPointsRowMetrics,
  EntrySource,
  MetricCell,
  PriceState,
  UploadedReport,
} from './model/entryPointsTypes';

const cell = (value: number | null, gradientValue?: number): MetricCell =>
  gradientValue === undefined ? { value } : { value, gradientValue: clamp01(gradientValue) };

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;

  if (value < 0) return 0;

  if (value > 1) return 1;

  return value;
}

const adPercentStateOf = (value: number): AdPercentState => {
  if (value === 0) return 'none';

  if (value < 30) return 'green';

  if (value < 50) return 'peach';

  if (value < 70) return 'orange';

  return 'pink';
};

const priceStateOf = (price: number, max: number): PriceState => {
  if (max <= 0) return 'none';

  if (price > max) return 'over';

  if (price > max * 0.7) return 'warn';

  return 'none';
};

const totalRow: EntryPointsRow = {
  rowId: 'src-total',
  source: 'total',
  spent: 201556,
  adImpressions: 21556,
  adClicks: 12360,
  cpm: 126,
  adPercent: 9.4,
  adPercentState: adPercentStateOf(9.4),
  organicPercent: 83.81,
  drrz: cell(9.4, 9.4 / 30),
  marginPercent: cell(16.84),
  marginRub: 200,
  impressionsCount: 21556,
  impressionsShare: cell(16.84, 0.27),
  clicksCount: 10,
  clicksShare: cell(100, 1),
  ctr: 9.4,
  clicksPrice: 0.22,
  clicksPriceState: priceStateOf(0.22, 20.55),
  clicksMax: 20.55,
  bagsCount: 10,
  bagsShare: cell(100, 1),
  clickToBag: cell(9.4, 9.4 / 100),
  bagsPrice: 1,
  bagsPriceState: priceStateOf(1, 20.55),
  bagsMax: 20.55,
  ordersCount: 10,
  ordersShare: cell(100, 1),
  bagToOrder: cell(9.4, 9.4 / 100),
  ordersPrice: 1,
  ordersPriceState: priceStateOf(1, 20.55),
  ordersMax: 20.55,
  impressionToOrder: cell(0.84, 0.0084),
  clickToOrder: cell(2.84, 2.84 / 100),
  potential10x: cell(null),
};

const searchRow: EntryPointsRow = {
  rowId: 'src-search',
  source: 'search',
  spent: 21556,
  adImpressions: 11,
  adClicks: 11,
  cpm: 130,
  adPercent: 8.04,
  adPercentState: adPercentStateOf(8.04),
  organicPercent: 96.87,
  drrz: cell(8.04, 8.04 / 30),
  marginPercent: cell(16.84),
  marginRub: 200,
  impressionsCount: 11,
  impressionsShare: cell(16.84, 0.27),
  clicksCount: 11,
  clicksShare: cell(71.72, 0.7172),
  ctr: 8.04,
  clicksPrice: 0,
  clicksPriceState: priceStateOf(0, 7.22),
  clicksMax: 7.22,
  bagsCount: 11,
  bagsShare: cell(71.72, 0.7172),
  clickToBag: cell(8.04, 0.0804),
  bagsPrice: 0,
  bagsPriceState: priceStateOf(0, 7.22),
  bagsMax: 7.22,
  ordersCount: 11,
  ordersShare: cell(71.72, 0.7172),
  bagToOrder: cell(8.04, 0.0804),
  ordersPrice: 0,
  ordersPriceState: priceStateOf(0, 7.22),
  ordersMax: 7.22,
  impressionToOrder: cell(0.27, 0.0027),
  clickToOrder: cell(3.34, 0.0334),
  potential10x: cell(48, 1),
};

const shelvesRow: EntryPointsRow = {
  rowId: 'src-shelves',
  source: 'shelves',
  spent: 1556,
  adImpressions: 15,
  adClicks: 15,
  cpm: 126,
  adPercent: 0,
  adPercentState: adPercentStateOf(0),
  organicPercent: 73.51,
  drrz: cell(0),
  marginPercent: cell(19.84),
  marginRub: 200,
  impressionsCount: 15,
  impressionsShare: cell(16.84, 0.27),
  clicksCount: 15,
  clicksShare: cell(0),
  ctr: 11.24,
  clicksPrice: 0.03,
  clicksPriceState: priceStateOf(0.03, 1.22),
  clicksMax: 1.22,
  bagsCount: 15,
  bagsShare: cell(0),
  clickToBag: cell(11.24, 0.1124),
  bagsPrice: 2,
  bagsPriceState: priceStateOf(2, 1.22),
  bagsMax: 1.22,
  ordersCount: 15,
  ordersShare: cell(0),
  bagToOrder: cell(11.24, 0.1124),
  ordersPrice: 2,
  ordersPriceState: priceStateOf(2, 1.22),
  ordersMax: 1.22,
  impressionToOrder: cell(16.84, 0.1684),
  clickToOrder: cell(3.34, 0.0334),
  potential10x: cell(6, 0.13),
};

const externalRow: EntryPointsRow = {
  rowId: 'src-external',
  source: 'external',
  spent: 21556,
  adImpressions: 56,
  adClicks: 56,
  cpm: 0,
  adPercent: 103.23,
  adPercentState: adPercentStateOf(103.23),
  organicPercent: 100,
  drrz: cell(103.23, 1),
  marginPercent: cell(16.84),
  marginRub: 0,
  impressionsCount: 56,
  impressionsShare: cell(16.84, 0.27),
  clicksCount: 56,
  clicksShare: cell(18.84, 0.1884),
  ctr: 103.23,
  clicksPrice: 0.3,
  clicksPriceState: priceStateOf(0.3, 7.14),
  clicksMax: 7.14,
  bagsCount: 56,
  bagsShare: cell(18.84, 0.1884),
  clickToBag: cell(103.23, 1),
  bagsPrice: 11,
  bagsPriceState: priceStateOf(11, 7.14),
  bagsMax: 7.14,
  ordersCount: 56,
  ordersShare: cell(18.84, 0.1884),
  bagToOrder: cell(103.23, 1),
  ordersPrice: 11,
  ordersPriceState: priceStateOf(11, 7.14),
  ordersMax: 7.14,
  impressionToOrder: cell(16.84, 0.1684),
  clickToOrder: cell(5.34, 0.0534),
  potential10x: cell(null),
};

const otherRow: EntryPointsRow = {
  rowId: 'src-other',
  source: 'other',
  spent: 1556,
  adImpressions: 11,
  adClicks: 11,
  cpm: 130,
  adPercent: 0,
  adPercentState: adPercentStateOf(0),
  organicPercent: 96.87,
  drrz: cell(0),
  marginPercent: cell(16.84),
  marginRub: 200,
  impressionsCount: 11,
  impressionsShare: cell(60.84, 1),
  clicksCount: 23,
  clicksShare: cell(1.42, 0.0142),
  ctr: 5.81,
  clicksPrice: 3.0,
  clicksPriceState: priceStateOf(3.0, 7.22),
  clicksMax: 7.22,
  bagsCount: 23,
  bagsShare: cell(1.42, 0.0142),
  clickToBag: cell(5.81, 0.0581),
  bagsPrice: 6,
  bagsPriceState: priceStateOf(6, 7.22),
  bagsMax: 7.22,
  ordersCount: 23,
  ordersShare: cell(1.42, 0.0142),
  bagToOrder: cell(5.81, 0.0581),
  ordersPrice: 6,
  ordersPriceState: priceStateOf(6, 7.22),
  ordersMax: 7.22,
  impressionToOrder: cell(0.27, 0.0027),
  clickToOrder: cell(16.84, 0.1684),
  potential10x: cell(null),
};

export const SOURCE_BLOCK_ROWS: EntryPointsRow[] = [
  totalRow,
  searchRow,
  shelvesRow,
  externalRow,
  otherRow,
];

const buildFilterRows = (suffix: string): EntryPointsRow[] =>
  SOURCE_BLOCK_ROWS.map((row) => ({ ...row, rowId: `${row.rowId}-${suffix}` }));

export const FILTER_BLOCK_ROWS: EntryPointsRow[] = buildFilterRows('filter');

const PRODUCT_TITLES = [
  'Костюмы купальные',
  'Купальник раздельный',
  'Купальник слитный',
  'Парео пляжное',
  'Сарафан летний',
  'Платье пляжное',
  'Туника летняя',
  'Шорты пляжные',
];

type CellAdjustOptions = {
  multiplier: number;
  marginPercentOverride?: number;
};

const adjustMetricCell = (
  source: MetricCell,
  multiplier: number,
  override?: number,
): MetricCell => {
  if (override !== undefined) {
    return { value: override, gradientValue: source.gradientValue };
  }

  if (source.value === null) return { value: null, gradientValue: source.gradientValue };

  const next = Math.round(source.value * multiplier * 100) / 100;

  return source.gradientValue === undefined
    ? { value: next }
    : { value: next, gradientValue: clamp01(source.gradientValue * multiplier) };
};

const adjustNumber = (value: number, multiplier: number): number =>
  Math.round(value * multiplier * 100) / 100;

const adjustRow = (row: EntryPointsRow, options: CellAdjustOptions): EntryPointsRow => {
  const { multiplier, marginPercentOverride } = options;

  const next: EntryPointsRowMetrics = {
    spent: adjustNumber(row.spent, multiplier),
    adImpressions: adjustNumber(row.adImpressions, multiplier),
    adClicks: adjustNumber(row.adClicks, multiplier),
    cpm: adjustNumber(row.cpm, multiplier),
    adPercent: adjustNumber(row.adPercent, multiplier),
    adPercentState: adPercentStateOf(adjustNumber(row.adPercent, multiplier)),
    organicPercent: adjustNumber(row.organicPercent, multiplier),
    drrz: adjustMetricCell(row.drrz, multiplier),
    marginPercent: adjustMetricCell(row.marginPercent, multiplier, marginPercentOverride),
    marginRub: adjustNumber(row.marginRub, multiplier),
    impressionsCount: adjustNumber(row.impressionsCount, multiplier),
    impressionsShare: adjustMetricCell(row.impressionsShare, multiplier),
    clicksCount: adjustNumber(row.clicksCount, multiplier),
    clicksShare: adjustMetricCell(row.clicksShare, multiplier),
    ctr: adjustNumber(row.ctr, multiplier),
    clicksPrice: adjustNumber(row.clicksPrice, multiplier),
    clicksPriceState: priceStateOf(
      adjustNumber(row.clicksPrice, multiplier),
      adjustNumber(row.clicksMax, multiplier),
    ),
    clicksMax: adjustNumber(row.clicksMax, multiplier),
    bagsCount: adjustNumber(row.bagsCount, multiplier),
    bagsShare: adjustMetricCell(row.bagsShare, multiplier),
    clickToBag: adjustMetricCell(row.clickToBag, multiplier),
    bagsPrice: adjustNumber(row.bagsPrice, multiplier),
    bagsPriceState: priceStateOf(
      adjustNumber(row.bagsPrice, multiplier),
      adjustNumber(row.bagsMax, multiplier),
    ),
    bagsMax: adjustNumber(row.bagsMax, multiplier),
    ordersCount: adjustNumber(row.ordersCount, multiplier),
    ordersShare: adjustMetricCell(row.ordersShare, multiplier),
    bagToOrder: adjustMetricCell(row.bagToOrder, multiplier),
    ordersPrice: adjustNumber(row.ordersPrice, multiplier),
    ordersPriceState: priceStateOf(
      adjustNumber(row.ordersPrice, multiplier),
      adjustNumber(row.ordersMax, multiplier),
    ),
    ordersMax: adjustNumber(row.ordersMax, multiplier),
    impressionToOrder: adjustMetricCell(row.impressionToOrder, multiplier),
    clickToOrder: adjustMetricCell(row.clickToOrder, multiplier),
    potential10x: adjustMetricCell(row.potential10x, multiplier),
  };

  return { ...row, ...next };
};

const SOURCE_TEMPLATE: EntrySource[] = ['search', 'shelves', 'external', 'other'];
const SOURCE_ROW_BY_KEY: Record<EntrySource, EntryPointsRow> = {
  search: searchRow,
  shelves: shelvesRow,
  external: externalRow,
  other: otherRow,
};

function makeProducts(count: number): EntryPointsProductGroup[] {
  return Array.from({ length: count }, (_, i) => {
    const idx = i + 1;
    const variance = (i % 5) * 0.7;
    const multiplier = 0.4 + (((i * 73) % 100) + ((i * 17) % 31)) / 100;
    const productId = `prod-${idx}`;

    const rows: EntryPointsRow[] = SOURCE_TEMPLATE.map((sourceKey) => {
      const baseRow = SOURCE_ROW_BY_KEY[sourceKey];
      const marginOverride = (() => {
        switch (sourceKey) {
          case 'search':
            return 16.84 + variance;
          case 'shelves':
            return 19.84 - variance;
          case 'external':
            return Math.max(3.84, 12.84 - variance);
          case 'other':
            return 10.84 + variance;
        }
      })();

      const adjusted = adjustRow(baseRow, {
        multiplier,
        marginPercentOverride: marginOverride,
      });

      return { ...adjusted, rowId: `${productId}-${sourceKey}` };
    });

    return {
      productId,
      title: PRODUCT_TITLES[i % PRODUCT_TITLES.length],
      article: `21906526${(idx % 10).toString()} / р-001-${idx.toString().padStart(2, '0')}`,
      imageUrl: '',
      rows,
    };
  });
}

export const PRODUCTS_MOCK: EntryPointsProductGroup[] = makeProducts(20);

export const SOURCE_HEADER_PRODUCT: EntryPointsProductGroup = {
  productId: 'header',
  title: 'Костюмы купальные',
  article: '219065263 / р-001-81',
  imageUrl: '',
  rows: SOURCE_BLOCK_ROWS,
};

export const PRODUCTS_FLAT_ROWS: EntryPointsRow[] = PRODUCTS_MOCK.flatMap((group) => group.rows);

export const UPLOADED_REPORTS_MOCK: UploadedReport[] = [
  { id: 'r1', label: '01.01 - 31.01.26 — ООО "ПРЕМИУМ"' },
  { id: 'r2', label: '14.02 - 14.03.26 — ИП Сафонова Г. П.' },
  { id: 'r3', label: '01.01 - 31.01.26 — ООО "ПРЕМИУМ"' },
  { id: 'r4', label: '14.02 - 14.03.26 — ИП Сафонова Г. П.' },
  { id: 'r5', label: '14.03 - 20.03.26 — ИП Мышов В. Н.' },
];
