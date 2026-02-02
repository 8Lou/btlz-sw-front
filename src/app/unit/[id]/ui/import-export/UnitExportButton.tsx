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
      <Button className="!w-27.25" size="xxs" onClick={handleExport} variant="outline">
        <div className="mr-1">
          <ExportIcon className="text-gray-700" />
        </div>
        Экспорт
      </Button>
    </div>
  );
};

export default UnitExportButton;
