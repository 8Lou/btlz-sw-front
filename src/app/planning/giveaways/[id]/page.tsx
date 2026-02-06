import { useEnvGuard } from '@/shared/guards/useEnvGuard';
import PlanningPlaceholderPage from '../../components/PlanningPlaceholderPage';

export default function PlanningGiveawaysPage() {
  useEnvGuard('Planning');
  
  return <PlanningPlaceholderPage title="Планирование раздачи" />;
}
