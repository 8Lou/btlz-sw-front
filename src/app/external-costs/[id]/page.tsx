import { useEnvGuard } from '@/shared/guards/useEnvGuard';
import ExternalCostsPage from '../page';

export default function ExternalCostsTable() {
  useEnvGuard('ExternalCosts');
  return <ExternalCostsPage />;
}
