import type { ColumnDef } from '@tanstack/react-table';
import type { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';
import type { ChecklistTableBlock } from '@/app/checklist/[id]/blocks/types';
import {
  CONVERSIONS_SECTION_LEAF_COLUMN_IDS,
  CONVERSIONS_DEFERRED_METRIC_COLUMNS,
} from '@/app/checklist/[id]/blocks/conversions-block/config';
import {
  conversionsBasketGroupColumn,
  conversionsBuyoutsGroupColumn,
  conversionsCanceledGroupColumn,
  conversionsCardCrColumn,
  conversionsDeferredGroupColumn,
  conversionsOrdersGroupColumn,
  conversionsPromoGroupColumn,
  conversionsReturnedGroupColumn,
} from '@/app/checklist/[id]/blocks/conversions-block/buildConversionsColumns';

export type {
  ConversionFormatContext,
  ConversionFormatRule,
  ConversionMetricColumnConfig,
  ConversionMetricFormat,
} from '@/app/checklist/[id]/blocks/conversions-block/conversionTypes';

export { CONVERSIONS_SECTION_LEAF_COLUMN_IDS };

export const CONVERSIONS_DEFERRED_LEAF_COLUMN_IDS = CONVERSIONS_DEFERRED_METRIC_COLUMNS.map(
  (c) => c.id,
);

export const conversionsBlock: ChecklistTableBlock<ChecklistRow> = {
  id: 'conversions',
  section: {
    id: 'conversions_section',
    label: 'Конверсии',
    barColor: 'var(--color-sky-150)',
    defaultExpanded: true,
    barHeaderHeight: 105,
    columnIds: CONVERSIONS_SECTION_LEAF_COLUMN_IDS,
  },
  columns: [
    conversionsDeferredGroupColumn,
    conversionsBasketGroupColumn,
    conversionsOrdersGroupColumn,
    conversionsPromoGroupColumn,
    conversionsCardCrColumn,
    conversionsBuyoutsGroupColumn,
    conversionsCanceledGroupColumn,
    conversionsReturnedGroupColumn,
  ] as ColumnDef<ChecklistRow>[],
};
