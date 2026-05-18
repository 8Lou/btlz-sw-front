'use client';

import { useMemo, useState } from 'react';
import { FilterPopoverContent, FilterPopoverTrigger } from '@/shared/ui/filter-popover';
import FilterIcon from '@/public/images/icons/FilterIcon';
import type { SkuItem } from '@/features/sku-select';
import {
  ABC_LABEL,
  type AbcCategory,
  type ActionPlanRow,
  type ActionPlanStatus,
} from '../model/action-plan.types';
import { MultiCheckList, type MultiCheckOption } from './MultiCheckList';

const ABC_ORDER: AbcCategory[] = ['retain', 'top_grow', 'grow', 'liquidate'];

const STATUS_ORDER: ActionPlanStatus[] = ['new', 'in_progress', 'done', 'postponed', 'pending'];

const STATUS_LABEL: Record<ActionPlanStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  done: 'Сделано',
  postponed: 'Отложено',
  pending: 'Ожидание',
  deleted: 'Удалено',
};

interface Props {
  allRows: ActionPlanRow[];
  selectedActionIds: string[];
  selectedNmIds: number[];
  selectedAbc: AbcCategory[];
  selectedStatuses: ActionPlanStatus[];
  onActionIdsChange: (next: string[]) => void;
  onNmIdsChange: (next: number[]) => void;
  onAbcChange: (next: AbcCategory[]) => void;
  onStatusesChange: (next: ActionPlanStatus[]) => void;
}

function badge(label: string, count: number): string {
  return count > 0 ? `${label} (${count})` : label;
}

export const TaskFilterBar = ({
  allRows,
  selectedActionIds,
  selectedNmIds,
  selectedAbc,
  selectedStatuses,
  onActionIdsChange,
  onNmIdsChange,
  onAbcChange,
  onStatusesChange,
}: Props) => {
  const [skuOpen, setSkuOpen] = useState(false);
  const [skuSearch, setSkuSearch] = useState('');

  const actionOptions: MultiCheckOption[] = useMemo(() => {
    const seen = new Map<string, string>();

    for (const r of allRows) {
      if (!seen.has(r.actionId)) seen.set(r.actionId, r.actionDescription);
    }

    return Array.from(seen.entries())
      .map(([id, label]) => ({ value: id, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'ru'));
  }, [allRows]);

  const abcOptions: MultiCheckOption<AbcCategory>[] = useMemo(() => {
    const present = new Set<AbcCategory>();

    for (const r of allRows) present.add(r.abcCategory);

    return ABC_ORDER.filter((a) => present.has(a)).map((a) => ({
      value: a,
      label: ABC_LABEL[a],
    }));
  }, [allRows]);

  const statusOptions: MultiCheckOption<ActionPlanStatus>[] = useMemo(
    () => STATUS_ORDER.map((s) => ({ value: s, label: STATUS_LABEL[s] })),
    [],
  );

  const skuItems: SkuItem[] = useMemo(() => {
    const seen = new Map<number, SkuItem>();

    for (const r of allRows) {
      if (seen.has(r.nmId)) continue;

      seen.set(r.nmId, {
        id: r.nmId,
        title: r.productTitle ?? `nm ${r.nmId}`,
        nmId: String(r.nmId),
        vendorCode: r.vendorCode ?? '',
        imageUrl: r.productImageUrl ?? undefined,
      });
    }

    return Array.from(seen.values());
  }, [allRows]);

  const filteredSkuItems: SkuItem[] = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();

    if (!q) return skuItems;

    return skuItems.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.nmId.toLowerCase().includes(q) ||
        (s.vendorCode ?? '').toLowerCase().includes(q),
    );
  }, [skuItems, skuSearch]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterPopoverTrigger
        placement="bottomLeft"
        open={skuOpen}
        onOpenChange={setSkuOpen}
        buttonVariant="outline"
        buttonSize="sm"
        buttonClassName="flex items-center gap-2"
        label={badge('SKU', selectedNmIds.length)}
        iconLeft={<FilterIcon />}
        content={
          <FilterPopoverContent
            searchValue={skuSearch}
            onSearchChange={(e) => setSkuSearch(e.target.value)}
            searchItems={filteredSkuItems}
            skuItems={skuItems}
            selectedSkuIds={selectedNmIds}
            onSkuApply={(ids) => onNmIdsChange(ids)}
            onApply={() => setSkuOpen(false)}
            onReset={() => {
              onNmIdsChange([]);
              setSkuSearch('');
              setSkuOpen(false);
            }}
          />
        }
      />
      <FilterPopoverTrigger
        placement="bottomLeft"
        buttonVariant="outline"
        buttonSize="sm"
        buttonClassName="flex items-center gap-2"
        label={badge('Задачи', selectedActionIds.length)}
        iconLeft={<FilterIcon />}
        content={(ctx) => (
          <MultiCheckList
            options={actionOptions}
            value={selectedActionIds}
            searchable
            onApply={onActionIdsChange}
            onClose={ctx.close}
          />
        )}
      />
      <FilterPopoverTrigger
        placement="bottomLeft"
        buttonVariant="outline"
        buttonSize="sm"
        buttonClassName="flex items-center gap-2"
        label={badge('ABC', selectedAbc.length)}
        iconLeft={<FilterIcon />}
        content={(ctx) => (
          <MultiCheckList<AbcCategory>
            options={abcOptions}
            value={selectedAbc}
            onApply={onAbcChange}
            onClose={ctx.close}
          />
        )}
      />
      <FilterPopoverTrigger
        placement="bottomLeft"
        buttonVariant="outline"
        buttonSize="sm"
        buttonClassName="flex items-center gap-2"
        label={badge('Статус', selectedStatuses.length)}
        iconLeft={<FilterIcon />}
        content={(ctx) => (
          <MultiCheckList<ActionPlanStatus>
            options={statusOptions}
            value={selectedStatuses}
            onApply={onStatusesChange}
            onClose={ctx.close}
          />
        )}
      />
    </div>
  );
};
