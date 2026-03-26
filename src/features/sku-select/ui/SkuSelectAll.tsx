import Checkbox from '@/shared/ui/checkbox/Checkbox';

interface SkuSelectAllProps {
  isAllSelected: boolean;
  isIndeterminate: boolean;
  onToggleAll: () => void;
}

export const SkuSelectAll = ({
  isAllSelected,
  isIndeterminate,
  onToggleAll,
}: SkuSelectAllProps) => (
  <div className="w-full px-3 border-t border-gray-300">
    <div
      onClick={onToggleAll}
      className="flex items-center gap-2.5 h-10 px-3 rounded-md cursor-pointer select-none hover:opacity-80"
    >
      <div className="w-4.5 h-4.5 shrink-0 flex items-center justify-center">
        <Checkbox
          size="sm"
          checked={isAllSelected}
          indeterminate={isIndeterminate}
          onChange={onToggleAll}
        />
      </div>
      <span className="text-sm text-black">Выбрать все</span>
    </div>
  </div>
);
