import { NextResponse } from 'next/server';
import { resolveUserFromAuthorization } from '@/features/feature-flags/lib/auth.server';
import { isFeatureFlagsAdmin } from '@/features/feature-flags/lib/access.server';

export async function GET(req: Request): Promise<Response> {
  const authorization = req.headers.get('authorization');

  if (!authorization) {
    return NextResponse.json({ canAccess: false }, { status: 401 });
  }

  const user = await resolveUserFromAuthorization(authorization);

  if (!user) {
    return NextResponse.json({ canAccess: false }, { status: 401 });
  }

  return NextResponse.json({ canAccess: isFeatureFlagsAdmin(user.id) });
}
