import type { EntryRow, ProductGroup, UploadedReport } from './types';

const totalRow: EntryRow = {
  source: 'total',
  spent: 201556,
  adImpressions: 21556,
  adClicks: 12360,
  cpm: 126,
  adPercent: 9.4,
  organicPercent: 83.81,
  drrz: 9.4,
  marginPercent: 16.84,
  marginRub: 200,
  impressionsCount: 21556,
  impressionsShare: 16.84,
  clicksCount: 10,
  clicksShare: 100,
  ctr: 9.4,
  clicksPrice: 0.22,
  clicksMax: 20.55,
  bagsCount: 10,
  bagsShare: 100,
  clickToBag: 9.4,
  bagsPrice: 1,
  bagsMax: 20.55,
  ordersCount: 10,
  ordersShare: 100,
  bagToOrder: 9.4,
  ordersPrice: 1,
  ordersMax: 20.55,
  impressionToOrder: 0.84,
  clickToOrder: 2.84,
  potential10x: null,
};

const searchRow: EntryRow = {
  source: 'search',
  spent: 21556,
  adImpressions: 11,
  adClicks: 11,
  cpm: 130,
  adPercent: 8.04,
  organicPercent: 96.87,
  drrz: 8.04,
  marginPercent: 16.84,
  marginRub: 200,
  impressionsCount: 11,
  impressionsShare: 16.84,
  clicksCount: 11,
  clicksShare: 71.72,
  ctr: 8.04,
  clicksPrice: 0,
  clicksMax: 7.22,
  bagsCount: 11,
  bagsShare: 71.72,
  clickToBag: 8.04,
  bagsPrice: 0,
  bagsMax: 7.22,
  ordersCount: 11,
  ordersShare: 71.72,
  bagToOrder: 8.04,
  ordersPrice: 0,
  ordersMax: 7.22,
  impressionToOrder: 0.27,
  clickToOrder: 3.34,
  potential10x: 48,
};

const shelvesRow: EntryRow = {
  source: 'shelves',
  spent: 1556,
  adImpressions: 15,
  adClicks: 15,
  cpm: 126,
  adPercent: 0,
  organicPercent: 73.51,
  drrz: 0,
  marginPercent: 19.84,
  marginRub: 200,
  impressionsCount: 15,
  impressionsShare: 16.84,
  clicksCount: 15,
  clicksShare: 0,
  ctr: 11.24,
  clicksPrice: 0.03,
  clicksMax: 1.22,
  bagsCount: 15,
  bagsShare: 0,
  clickToBag: 11.24,
  bagsPrice: 2,
  bagsMax: 1.22,
  ordersCount: 15,
  ordersShare: 0,
  bagToOrder: 11.24,
  ordersPrice: 2,
  ordersMax: 1.22,
  impressionToOrder: 16.84,
  clickToOrder: 3.34,
  potential10x: 6,
};

const externalRow: EntryRow = {
  source: 'external',
  spent: 21556,
  adImpressions: 56,
  adClicks: 56,
  cpm: 0,
  adPercent: 103.23,
  organicPercent: 100,
  drrz: 103.23,
  marginPercent: 16.84,
  marginRub: 0,
  impressionsCount: 56,
  impressionsShare: 16.84,
  clicksCount: 56,
  clicksShare: 18.84,
  ctr: 103.23,
  clicksPrice: 0.3,
  clicksMax: 7.14,
  bagsCount: 56,
  bagsShare: 18.84,
  clickToBag: 103.23,
  bagsPrice: 11,
  bagsMax: 7.14,
  ordersCount: 56,
  ordersShare: 18.84,
  bagToOrder: 103.23,
  ordersPrice: 11,
  ordersMax: 7.14,
  impressionToOrder: 16.84,
  clickToOrder: 5.34,
  potential10x: null,
};

const otherRow: EntryRow = {
  source: 'other',
  spent: 1556,
  adImpressions: 11,
  adClicks: 11,
  cpm: 130,
  adPercent: 0,
  organicPercent: 96.87,
  drrz: 0,
  marginPercent: 16.84,
  marginRub: 200,
  impressionsCount: 11,
  impressionsShare: 60.84,
  clicksCount: 23,
  clicksShare: 1.42,
  ctr: 5.81,
  clicksPrice: 3.0,
  clicksMax: 7.22,
  bagsCount: 23,
  bagsShare: 1.42,
  clickToBag: 5.81,
  bagsPrice: 6,
  bagsMax: 7.22,
  ordersCount: 23,
  ordersShare: 1.42,
  bagToOrder: 5.81,
  ordersPrice: 6,
  ordersMax: 7.22,
  impressionToOrder: 0.27,
  clickToOrder: 16.84,
  potential10x: null,
};

export const SOURCE_BLOCK_ROWS: EntryRow[] = [
  totalRow,
  searchRow,
  shelvesRow,
  externalRow,
  otherRow,
];

export const FILTER_BLOCK_ROWS: EntryRow[] = SOURCE_BLOCK_ROWS;

const PRODUCT_IMAGE = '';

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

type NumericKey = {
  [K in keyof EntryRow]: EntryRow[K] extends number | null ? K : never;
}[keyof EntryRow];

const NUMERIC_KEYS: NumericKey[] = [
  'spent',
  'adImpressions',
  'adClicks',
  'cpm',
  'adPercent',
  'organicPercent',
  'drrz',
  'marginPercent',
  'marginRub',
  'impressionsCount',
  'impressionsShare',
  'clicksCount',
  'clicksShare',
  'ctr',
  'clicksPrice',
  'clicksMax',
  'bagsCount',
  'bagsShare',
  'clickToBag',
  'bagsPrice',
  'bagsMax',
  'ordersCount',
  'ordersShare',
  'bagToOrder',
  'ordersPrice',
  'ordersMax',
  'impressionToOrder',
  'clickToOrder',
  'potential10x',
];

function scaleRow(row: EntryRow, multiplier: number): EntryRow {
  const next: EntryRow = { ...row };
  for (const key of NUMERIC_KEYS) {
    const value = row[key];
    if (value === null) continue;
    next[key] = Math.round(value * multiplier * 100) / 100;
  }
  return next;
}

function makeProducts(count: number): ProductGroup[] {
  return Array.from({ length: count }, (_, i) => {
    const idx = i + 1;
    const variance = (i % 5) * 0.7;
    // pseudo-random multiplier per product so sorting any column visibly reorders rows
    const mul = 0.4 + (((i * 73) % 100) + ((i * 17) % 31)) / 100;
    return {
      productId: `prod-${idx}`,
      title: PRODUCT_TITLES[i % PRODUCT_TITLES.length],
      article: `21906526${(idx % 10).toString()} / р-001-${idx.toString().padStart(2, '0')}`,
      imageUrl: PRODUCT_IMAGE,
      rows: [
        { ...scaleRow(searchRow, mul), marginPercent: 16.84 + variance },
        { ...scaleRow(shelvesRow, mul), marginPercent: 19.84 - variance },
        { ...scaleRow(externalRow, mul), marginPercent: Math.max(3.84, 12.84 - variance) },
        { ...scaleRow(otherRow, mul), marginPercent: 10.84 + variance },
      ],
    };
  });
}

export const PRODUCTS_MOCK: ProductGroup[] = makeProducts(20);

export const SOURCE_HEADER_PRODUCT: ProductGroup = {
  productId: 'header',
  title: 'Костюмы купальные',
  article: '219065263 / р-001-81',
  imageUrl: PRODUCT_IMAGE,
  rows: SOURCE_BLOCK_ROWS,
};

export const PRODUCT_PICKER_OPTIONS: Pick<ProductGroup, 'productId' | 'title' | 'article'>[] = [
  { productId: 'p-1', title: 'Костюмы купальные', article: '219065263 / р-001-81' },
  { productId: 'p-2', title: 'Купальник раздельный', article: '219065264 / р-001-82' },
  { productId: 'p-3', title: 'Купальник слитный', article: '219065265 / р-001-83' },
  { productId: 'p-4', title: 'Парео пляжное', article: '219065266 / р-001-84' },
];

export const UPLOADED_REPORTS_MOCK: UploadedReport[] = [
  { id: 'r1', label: '01.01 - 31.01.26 — ООО "ПРЕМИУМ"' },
  { id: 'r2', label: '14.02 - 14.03.26 — ИП Сафонова Г. П.' },
  { id: 'r3', label: '01.01 - 31.01.26 — ООО "ПРЕМИУМ"' },
  { id: 'r4', label: '14.02 - 14.03.26 — ИП Сафонова Г. П.' },
  { id: 'r5', label: '14.03 - 20.03.26 — ИП Мышов В. Н.' },
];
