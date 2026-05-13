import { Select } from '@/shared/ui/select/Select';
import { FILTER_LABEL, type FilterDimension } from '../model/entryPointsTypes';
import styles from './EntryPointsTable.module.scss';

interface Props {
  primary: FilterDimension;
  secondary: FilterDimension;
  onPrimaryChange: (value: FilterDimension) => void;
  onSecondaryChange: (value: FilterDimension) => void;
}

const FILTER_OPTIONS: FilterDimension[] = ['all', 'cabinet', 'category', 'brand', 'splice'];
const FILTER_LABEL_TO_KEY: Record<string, FilterDimension> = Object.fromEntries(
  FILTER_OPTIONS.map((key) => [FILTER_LABEL[key], key]),
);
const FILTER_OPTION_LABELS = FILTER_OPTIONS.map((key) => FILTER_LABEL[key]);

const toKey = (label: string): FilterDimension | undefined => FILTER_LABEL_TO_KEY[label];

const FilterCardLeftCell = ({ primary, secondary, onPrimaryChange, onSecondaryChange }: Props) => {
  const handlePrimaryChange = (label: string) => {
    const key = toKey(label);

    if (key) onPrimaryChange(key);
  };

  const handleSecondaryChange = (label: string) => {
    const key = toKey(label);

    if (key) onSecondaryChange(key);
  };

  return (
    <div>
      <div className={styles.filterTitle}>Группировка по фильтрам</div>
      <div className={styles.filterStack}>
        <Select
          value={FILTER_LABEL[primary]}
          onChange={handlePrimaryChange}
          options={FILTER_OPTION_LABELS}
          size="sm"
        />
        <Select
          value={FILTER_LABEL[secondary]}
          onChange={handleSecondaryChange}
          options={FILTER_OPTION_LABELS}
          size="sm"
        />
      </div>
    </div>
  );
};

export default FilterCardLeftCell;
