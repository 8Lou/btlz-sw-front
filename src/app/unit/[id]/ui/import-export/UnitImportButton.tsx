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
          size="sm"
          onClick={() => setIsOpen(true)}
          variant="outline"
          leftIcon={<ImportIcon className="text-gray-700" />}
        >
          Импорт
        </Button>
      </div>
      <ImportFileModal isOpen={isOpen} onClose={setIsOpen} />
    </>
  );
};

export default UnitImportButton;
