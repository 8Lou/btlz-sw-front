import { UnitStatusType } from '@/features/unit/expense-accounting/socket-processing/types';
import type {
  UnitCalcError,
  UnitStatus,
} from '@/features/unit/expense-accounting/socket-processing/types';
import { CheckCircleIcon } from '@/public/images/icons';
import { Button } from '@/shared/ui/button';
import LoadingSpinner from '@/shared/ui/loading-spinner';

interface ExpenseAccountingStatusBadgeProps {
  statuses: Record<string, UnitStatus>;
  errors: UnitCalcError[];
  isConnected: boolean;
  onOpenErrors: () => void;
}

const ExpenseAccountingStatusBadge = ({
  statuses,
  errors,
  isConnected,
  onOpenErrors,
}: ExpenseAccountingStatusBadgeProps) => {
  const processingCount = Object.values(statuses).filter(
    (s) => s.status === UnitStatusType.PROCESSING,
  ).length;
  const failedCount = Object.values(statuses).filter(
    (s) => s.status === UnitStatusType.FAILED,
  ).length;
  const skippedCount = Object.values(statuses).filter(
    (s) => s.status === UnitStatusType.SKIPPED,
  ).length;
  const hasErrors = errors.length > 0;

  if (!isConnected) {
    return (
      <Button userEvents={false} size="sm" variant="outline">
        Подключение...
      </Button>
    );
  }

  if (processingCount > 0) {
    return (
      <Button userEvents={false} size="sm" variant="outline" leftIcon={<LoadingSpinner />}>
        Идет расчёт ({processingCount}){failedCount > 0 ? `, ${failedCount} с ошибкой` : ''}
      </Button>
    );
  }

  if (hasErrors && (failedCount > 0 || skippedCount > 0)) {
    return (
      <Button size="sm" variant="outline" color="destructive" onClick={onOpenErrors}>
        Есть ошибки ({errors.length})
      </Button>
    );
  }

  if (failedCount > 0) {
    return (
      <Button size="sm" variant="outline" color="destructive" onClick={onOpenErrors}>
        Расчёт завершён с ошибкой ({failedCount})
      </Button>
    );
  }

  return (
    <Button
      userEvents={false}
      size="sm"
      variant="outline"
      leftIcon={<CheckCircleIcon color="var(--color-primary-500)" />}
    >
      Расчёт завершён
    </Button>
  );
}

export default ExpenseAccountingStatusBadge;
