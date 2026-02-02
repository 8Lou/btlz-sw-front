import Button from '@/shared/ui/button/Button';
import { useState } from 'react';
import ImportFileModal from './ImportFileModal';
import ImportIcon from '@/icons/ImportIcon';

export const UnitImportButton = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <>
      <div className="flex">
        <Button
          className="!w-26.25"
          size="xxs"
          onClick={() => setIsOpen(true)}
          variant="outline"
        >
          <div className="mr-1">
            <ImportIcon className="text-gray-700" />
          </div>
          Импорт
        </Button>
      </div>
      <ImportFileModal isOpen={isOpen} onClose={setIsOpen} />
    </>
  );
};

export default UnitImportButton;
