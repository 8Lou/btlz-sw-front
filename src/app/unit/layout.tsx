'use client';

import { withSubscriptionGuard } from '@/shared/guards/subscription-guard';

const UnitLayout = ({ children }: { children: React.ReactNode }) => <>{children}</>;

export default withSubscriptionGuard(UnitLayout);
