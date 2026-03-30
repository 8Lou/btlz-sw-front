import { NextResponse } from 'next/server';
import { CHECKLIST_MOCK } from '@/app/api/wb-checklist/mock';

export async function POST(): Promise<Response> {
  return NextResponse.json(CHECKLIST_MOCK);
}
