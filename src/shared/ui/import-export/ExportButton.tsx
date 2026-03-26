import ExportIcon from '@/icons/ExportIcon';
import Button from '@/shared/ui/button/Button';

interface Props {
  onExport: () => void;
  disabled?: boolean;
}

export const ExportButton = ({ onExport, disabled = false }: Props) => {
  return (
    <div className="flex">
      <Button
        size="sm"
        onClick={onExport}
        variant="outline"
        leftIcon={<ExportIcon className="text-gray-700" />}
        disabled={disabled}
      >
        Экспорт
      </Button>
    </div>
  );
};
