import Button from '@/shared/ui/button/Button';
import { useState } from 'react';
import { FileImportModal } from '@/widgets/file-import';
import ImportIcon from '@/icons/ImportIcon';
import { FileImportModalProps } from '@/widgets/file-import';

const modalClassName =
  '!fixed top-3 right-3 bottom-3 !w-113.5 !max-w-113.5 !h-[calc(100vh-24px)] !max-h-[calc(100vh-24px)] z-[1000]';

type Props<T> = Omit<FileImportModalProps<T>, 'isOpen' | 'onClose'>;

export function ImportButton<T = Record<string, string | number | null>>(props: Props<T>) {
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
      <FileImportModal
        {...props}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        сlassName={modalClassName}
      />
    </>
  );
}
