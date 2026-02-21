import ExportIcon from '@/icons/ExportIcon';
import Button from '@/shared/ui/button/Button';
import { exportToExcel } from '@/shared/lib/file-export/exportToExcel';
import { unitExportColumns } from '@/app/unit/table-configs/exportConfig';
import type { UnitRow } from '../../model';

type Props = {
  data: UnitRow[];
};

export const UnitExportButton = ({ data }: Props) => {
  const handleExport = () => {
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
      >
        Экспорт
      </Button>
    </div>
  );
};

export default UnitExportButton;
