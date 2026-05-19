'use client';

import { withSubscriptionGuard } from '@/shared/guards/subscription-guard';

const PlanningLayout = ({ children }: { children: React.ReactNode }) => <>{children}</>;

export default withSubscriptionGuard(PlanningLayout);
