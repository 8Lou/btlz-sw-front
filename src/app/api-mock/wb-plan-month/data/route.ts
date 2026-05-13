import { NextResponse } from 'next/server';
import { getMonthlyPlanningMockResponse } from '@/app/api/wb-plan-month/mock';

export async function POST(req: Request): Promise<Response> {
  const body = await req.json().catch(() => ({}));
  const mock = getMonthlyPlanningMockResponse(body.isDetailedByWeeks ?? false);

  return NextResponse.json(mock);
}
