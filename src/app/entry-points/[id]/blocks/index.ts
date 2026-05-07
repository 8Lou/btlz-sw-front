export { composeColumns } from './types';
export type { EntryPointsTableBlock } from './types';
export { COL_LEFT_WIDTH, COL_METRIC_WIDTH, COL_SOURCE_WIDTH } from './columnHelper';

import { advertisingBlock } from './advertising';
import { marginBlock } from './margin';
import { impressionsBlock } from './impressions';
import { clicksBlock } from './clicks';
import { bagsBlock } from './bags';
import { ordersBlock } from './orders';
import { conversionsBlock } from './conversions';
import { potentialBlock } from './potential';
import type { EntryPointsTableBlock } from './types';

export const ENTRY_POINTS_BLOCKS: EntryPointsTableBlock[] = [
  advertisingBlock,
  marginBlock,
  impressionsBlock,
  clicksBlock,
  bagsBlock,
  ordersBlock,
  conversionsBlock,
  potentialBlock,
];
