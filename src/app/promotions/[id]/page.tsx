import { useEnvGuard } from '@/shared/guards/useEnvGuard';
import PromotionsPage from '../page';

export default function Promotions() {
  useEnvGuard('Promotions');
  return <PromotionsPage />;
}
