import { useEnvGuard } from '@/shared/guards/useEnvGuard';
import PlanningPlaceholderPage from '../../components/PlanningPlaceholderPage';

export default function PlanningActionsPage() {
  useEnvGuard('Planning');
  return <PlanningPlaceholderPage title="Планирование действия" />;
}
