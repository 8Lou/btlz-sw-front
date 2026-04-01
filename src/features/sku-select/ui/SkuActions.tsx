import Button from '@/shared/ui/button/Button';

interface SkuActionsProps {
  onApply: () => void;
  onReset: () => void;
}

export const SkuActions = ({ onApply, onReset }: SkuActionsProps) => (
  <div className="flex items-center gap-2 px-6 py-1.5 border-t border-gray-300">
    <Button size="sm" variant="primary" fullWidth onClick={onApply}>
      Применить
    </Button>
    <Button size="sm" variant="outline" fullWidth onClick={onReset}>
      Сбросить
    </Button>
  </div>
);
