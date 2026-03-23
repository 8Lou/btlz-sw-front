import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { SkuItem } from './types';
import { SkuItemImage } from './SkuItemImage';

interface SkuItemRowProps {
  item: SkuItem;
  selected: boolean;
  onToggle: (id: number) => void;
}

export const SkuItemRow = ({ item, selected, onToggle }: SkuItemRowProps) => (
  <div
    onClick={() => onToggle(item.id)}
    className={`flex items-center gap-3 px-2 h-10 rounded-lg cursor-pointer transition-colors ${
      selected ? 'bg-gray-75' : 'hover:bg-gray-75'
    }`}
  >
    <div className="w-7.5 h-10 shrink-0 flex items-center justify-center rounded overflow-hidden">
      <SkuItemImage imageUrl={item.imageUrl} title={item.title} />
    </div>

    <div className="flex flex-col flex-1 min-w-0 gap-1 justify-center">
      <div className="text-sm font-medium text-gray-800 truncate">{item.title}</div>
      <div className="text-sm text-gray-800 truncate">
        {item.nmId} / {item.vendorCode}
      </div>
    </div>

    <div className="w-6 h-6 shrink-0 flex items-center justify-center pointer-events-none">
      <Checkbox size="md" checked={selected} onChange={() => {}} variant="light" />
    </div>
  </div>
);
