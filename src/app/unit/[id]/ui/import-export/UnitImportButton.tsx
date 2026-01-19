import Button from '@/shared/ui/button/Button';
import { LucideDownload } from 'lucide-react';
import { useState } from 'react';
import ImportFileModal from './ImportFileModal';

export const UnitImportButton = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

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
            <LucideDownload size={14} className="text-gray-700" />
          </div>
          Импорт
        </Button>
      </div>
      <ImportFileModal isOpen={isOpen} onClose={setIsOpen} />
    </>
  );
};

export default UnitImportButton;
