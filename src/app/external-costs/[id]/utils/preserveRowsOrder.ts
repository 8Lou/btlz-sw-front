import type { ExternalCostRow } from '@/app/external-costs/[id]/types';

type OrderMap = Record<string, number>;

export function preserveRowsOrder(
  nextItems: ExternalCostRow[],
  orderMap: OrderMap,
): ExternalCostRow[] {
  const indexed = nextItems.map((row, idx) => ({ row, idx }));

  indexed.sort((a, b) => {
    const aPos = orderMap[String(a.row.id)];
    const bPos = orderMap[String(b.row.id)];
    const aKey = typeof aPos === 'number' ? aPos : Number.MAX_SAFE_INTEGER;
    const bKey = typeof bPos === 'number' ? bPos : Number.MAX_SAFE_INTEGER;

    if (aKey !== bKey) return aKey - bKey;

    return a.idx - b.idx;
  });

  return indexed.map((x) => x.row);
}
