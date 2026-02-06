import { useEnvGuard } from '@/shared/guards/useEnvGuard';
import PlanningPlaceholderPage from '../../components/PlanningPlaceholderPage'

export default function PlanningSummaryPage() {
  useEnvGuard('Planning');
  return <PlanningPlaceholderPage title="Планирование сводный" />;
}
