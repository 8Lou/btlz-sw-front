import { NextResponse } from 'next/server';
import type { ChecklistFiltersResponse } from '@/app/checklist/[id]/model/checklist.types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const filtersMock = require('./filters.mock.json') as ChecklistFiltersResponse;

export async function POST(): Promise<Response> {
  return NextResponse.json(filtersMock);
}
