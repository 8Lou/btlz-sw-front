import { NextRequest, NextResponse } from 'next/server';

interface WbUnitDrrCalculatorRequestDto {
  nmId: number;
  drrTarget: number;
}

interface WbUnitDrrCalculatorResponseDto {
  nmId: number;
  drrTarget: number;
  drrMarg: number | null;
  drrMaxCpm: number | null;
  drrMaxCpc: number | null;
}

export async function POST(request: NextRequest) {
  try {
    const body: WbUnitDrrCalculatorRequestDto = await request.json();

    const response: WbUnitDrrCalculatorResponseDto = {
      nmId: body.nmId,
      drrTarget: body.drrTarget,
      drrMarg: 0.218,
      drrMaxCpm: 567,
      drrMaxCpc: 6.2,
    };

    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error('Error processing DRR calculation request:', error);

    return new Response('Error processing request', { status: 500 });
  }
}
