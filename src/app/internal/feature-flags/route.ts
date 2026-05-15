import { NextResponse } from 'next/server';
import { isValidFlagKey } from '@/features/feature-flags';
import { resolveUserFromAuthorization } from '@/features/feature-flags/lib/auth.server';
import { isFeatureFlagsAdmin } from '@/features/feature-flags/lib/access.server';
import {
  readFeatureFlags,
  withFlagsWriteMutex,
  writeFeatureFlags,
} from '@/features/feature-flags/lib/storage.server';

export async function GET(): Promise<Response> {
  const flags = readFeatureFlags();

  return NextResponse.json(flags);
}

export async function PATCH(req: Request): Promise<Response> {
  const authorization = req.headers.get('authorization');

  if (!authorization) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await resolveUserFromAuthorization(authorization);

  if (!user || !isFeatureFlagsAdmin(user.id)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let body: Record<string, unknown>;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const updates: Record<string, boolean> = {};

  for (const [key, value] of Object.entries(body)) {
    if (!isValidFlagKey(key)) continue;

    if (typeof value !== 'boolean') continue;

    updates[key] = value;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'No valid flags provided' }, { status: 400 });
  }

  const merged = await withFlagsWriteMutex(() => {
    const current = readFeatureFlags();
    const result = { ...current, ...updates };

    writeFeatureFlags(result);

    return result;
  });

  return NextResponse.json(merged);
}
