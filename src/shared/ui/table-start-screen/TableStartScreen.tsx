import clsx from 'clsx';
import { Button } from '@/shared/ui/button';

interface Props {
  message: string;
  buttonLabel: string;
  onButtonClick: () => void;
  isButtonDisabled?: boolean;
  compact?: boolean;
  className?: string;
}

const TableStartScreen = ({
  message,
  buttonLabel,
  onButtonClick,
  isButtonDisabled = false,
  className,
}: Props) => (
  <div
    className={clsx(
      'pointer-events-none flex flex-col items-center justify-center gap-4 py-12 absolute inset-0 z-0 bg-transparent',
      className,
    )}
  >
    <p className="text-gray-500">{message}</p>
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="pointer-events-auto h-9 border-gray-500 px-3 font-medium text-gray-900"
      onClick={onButtonClick}
      disabled={isButtonDisabled}
    >
      {buttonLabel}
    </Button>
  </div>
);

export default TableStartScreen;
