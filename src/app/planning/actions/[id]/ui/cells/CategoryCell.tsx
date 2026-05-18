import clsx from 'clsx';
import {
  FOCUS_CATEGORY_LABEL,
  type ActionPlanRow,
  type FocusCategory,
} from '../../model/action-plan.types';

const categoryDot: Record<FocusCategory, string> = {
  traffic: 'bg-amber-500',
  conversions: 'bg-violet-500',
  stocks: 'bg-blue-500',
  profit: 'bg-orange-500',
};

interface Props {
  row: ActionPlanRow;
}

export const CategoryCell = ({ row }: Props) => (
  <span className="inline-flex items-center gap-1.5">
    <span
      className={clsx('inline-block w-2 h-2 rounded-full shrink-0', categoryDot[row.category])}
    />
    {FOCUS_CATEGORY_LABEL[row.category]}
  </span>
);
