import { NextResponse } from 'next/server';
import type { ChecklistResponse } from '@/app/checklist/[id]/model/checklist.types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const getAllMock = require('./getAll.mock.json') as ChecklistResponse;

export async function POST(): Promise<Response> {
  return NextResponse.json(getAllMock);
}
