import Button from '@/shared/ui/button/Button';
import { LucideArrowRightFromLine } from 'lucide-react';
import { useState } from 'react';

export const UnitExportButton = () => {
  const [, setIsOpen] = useState<boolean>(false);

  return (
    <>
      <div className="flex">
        <Button
          className="px-4! py-2!"
          size="xxs"
          onClick={() => setIsOpen(true)}
          variant="outline"
        >
          <div className="mr-1">
            <LucideArrowRightFromLine size={14} className="text-gray-700" />
          </div>
          Экспорт
        </Button>
      </div>
    </>
  );
};

export default UnitExportButton;
