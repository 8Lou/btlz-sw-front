import { Select } from '@/shared/ui/select/Select';
import { FILTER_LABEL, type FilterDimension } from '../types';

interface Props {
  value: FilterDimension;
  onChange: (value: FilterDimension) => void;
}

const FILTER_OPTIONS: FilterDimension[] = ['all', 'cabinet', 'category', 'brand', 'splice'];
const FILTER_LABEL_TO_KEY: Record<string, FilterDimension> = Object.fromEntries(
  FILTER_OPTIONS.map((key) => [FILTER_LABEL[key], key]),
);
const FILTER_OPTION_LABELS = FILTER_OPTIONS.map((key) => FILTER_LABEL[key]);

const FilterDimensionSelect = ({ value, onChange }: Props) => {
  const handleChange = (label: string) => {
    const key = FILTER_LABEL_TO_KEY[label];
    if (key) onChange(key);
  };

  return (
    <Select
      value={FILTER_LABEL[value]}
      onChange={handleChange}
      options={FILTER_OPTION_LABELS}
      size="sm"
    />
  );
};

export default FilterDimensionSelect;
