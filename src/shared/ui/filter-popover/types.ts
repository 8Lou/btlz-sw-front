import type { SkuItem } from '@/features/sku-select';
import { FilterPopoverRenderContext } from './FilterPopoverTrigger';

export type FilterPopoverContentType = {
  searchValue?: string;
  onSearchChange?: React.ChangeEventHandler<HTMLInputElement>;

  filterCategory?: string;
  onFilterCategoryChange?: (value: string) => void;
  filterCategoryOptions?: string[];

  filterValue?: string;
  onFilterValueChange?: (value: string) => void;
  filterValueOptions?: string[];
  filterValueDisabled?: boolean;

  extraCategory?: string;
  onExtraCategoryChange?: (value: string) => void;
  extraCategoryOptions?: string[];

  extraValue?: string;
  onExtraValueChange?: (value: string) => void;
  extraValueOptions?: string[];
  extraValueDisabled?: boolean;

  filterSources?: Array<{
    label: string;
    type: string;
    values: Array<{ title: string; value: string }>;
  }>;
  onCategoryFiltersChange?: (resolved: Record<string, string[]> | null) => void;

  isLoadingOptions?: boolean;
  hasErrorOptions?: boolean;

  searchItems?: SkuItem[];
  selectedSearchIds?: number[];
  onSearchApply?: (ids: number[]) => void;

  isSingleSelect?: boolean;
  skuItems?: SkuItem[];
  /** nmId в порядке приоритета — эти позиции показываются вверху списка */
  skuPriorityNmIds?: string[];
  selectedSkuIds?: number[];
  onSkuApply?: (ids: number[]) => void;
  onSingleSkuSelect?: (item: SkuItem) => void;

  onApply?: (ctx?: FilterPopoverRenderContext) => void | Promise<void>;
  onReset?: (ctx?: FilterPopoverRenderContext) => void;

  applyButtonLabel?: string;
  resetButtonLabel?: string;
};
