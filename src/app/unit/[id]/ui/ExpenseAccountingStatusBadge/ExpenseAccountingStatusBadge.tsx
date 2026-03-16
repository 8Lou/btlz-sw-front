import { useUnitCalcSignal } from '@/features/unit/expense-accounting/socket-processing';
import { UnitStatusType } from '@/features/unit/expense-accounting/socket-processing/types';
import { CheckCircleIcon } from '@/public/images/icons';
import { Button } from '@/shared/ui/button';
import { useParams } from 'next/navigation';
import LoadingSpinner from '@/shared/ui/loading-spinner';

function ExpenseAccountingStatusBadge() {
  const params = useParams();
  const id = Number(params?.id);

  const { statuses, isConnected } = useUnitCalcSignal([id]);

  const processingCount = Object.values(statuses).filter(
    (s) => s.status === UnitStatusType.PROCESSING,
  ).length;
  const failedCount = Object.values(statuses).filter(
    (s) => s.status === UnitStatusType.FAILED,
  ).length;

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
        Идет расчёт ({processingCount}) {failedCount > 0 ? `, ${failedCount} с ошибкой` : ''}
      </Button>
    );
  }

  if (failedCount > 0) {
    return (
      <Button userEvents={false} size="sm" variant="outline" color="destructive">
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
