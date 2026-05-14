import { NextResponse } from 'next/server';
import type { WbCardsFilterTrackedResponse } from '@/api';

const trackedMock = require('./tracked.mock.json') as WbCardsFilterTrackedResponse;

export async function PATCH(): Promise<Response> {
  return NextResponse.json(trackedMock);
}
