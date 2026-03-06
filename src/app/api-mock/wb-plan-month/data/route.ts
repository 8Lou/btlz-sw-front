import { NextResponse } from 'next/server';
import { getMonthlyPlanningMockResponse } from '@/app/api/wb-plan-month/mock';

export async function POST(): Promise<Response> {
  const mock = getMonthlyPlanningMockResponse();
  return NextResponse.json(mock);
}
