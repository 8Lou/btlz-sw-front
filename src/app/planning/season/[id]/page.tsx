'use client'
import { useEnvGuard } from '@/shared/guards/useEnvGuard';
import PlanningPlaceholderPage from '../../components/PlanningPlaceholderPage';

export default function PlanningSeasonPage() {
  useEnvGuard('Planning');
  return <PlanningPlaceholderPage title="Планирование сезон" />;
}
