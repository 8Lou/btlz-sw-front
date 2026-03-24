import { getWbCards } from '@/api/api';
import type { ProductSelectItem } from '@/shared/ui/product-select/types';
import { useEffect, useState } from 'react';

export function useWbCards(
  workspaceId: number | null,
  enabled = true,
): { items: ProductSelectItem[] } {
  const [items, setItems] = useState<ProductSelectItem[]>([]);

  useEffect(() => {
    if (!enabled || !workspaceId || Number.isNaN(workspaceId)) {
      return;
    }

    let isMounted = true;

    getWbCards(workspaceId)
      .then((response) => {
        if (isMounted) {
          setItems(response.items ?? []);
        }
      })
      .catch(() => {
        if (isMounted) {
          setItems([]);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [enabled, workspaceId]);

  return { items };
}
