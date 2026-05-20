'use client';

import { withSubscriptionGuard } from '@/features/billing-access';

const UnitLayout = ({ children }: { children: React.ReactNode }) => <>{children}</>;

export default withSubscriptionGuard(UnitLayout);
