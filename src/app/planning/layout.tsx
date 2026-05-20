'use client';

import { withSubscriptionGuard } from '@/features/billing-access';

const PlanningLayout = ({ children }: { children: React.ReactNode }) => <>{children}</>;

export default withSubscriptionGuard(PlanningLayout);
