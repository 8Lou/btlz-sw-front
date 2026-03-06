import { unitExportColumns } from '@/app/unit/table-configs/exportConfig';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { useExpenseAccountingHistory } from '@/features/unit/expense-accounting-export';
import ExportIcon from '@/icons/ExportIcon';
import { exportToExcel } from '@/shared/lib/file-export/exportToExcel';
import Button from '@/shared/ui/button/Button';

export const UnitExportButton = () => {
  const workspaceId = useWorkspaceId();

  const { data } = useExpenseAccountingHistory(workspaceId);
  const isDisabled = !data || data.length === 0;

  const handleExport = () => {
    if (isDisabled) {
      return;
    }
    exportToExcel(data, {
      columns: unitExportColumns,
      fileName: 'unit-data.xlsx',
      sheetName: 'Unit',
    });
  };

  return (
    <div className="flex">
      <Button
        size="sm"
        onClick={handleExport}
        variant="outline"
        leftIcon={<ExportIcon className="text-gray-700" />}
        disabled={isDisabled}
      >
        Экспорт
      </Button>
    </div>
  );
};

export default UnitExportButton;
