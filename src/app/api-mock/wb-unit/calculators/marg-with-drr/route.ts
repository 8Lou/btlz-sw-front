import { NextRequest, NextResponse } from 'next/server';

interface WbUnitMargWithDrrCalculatorRequestDto {
  nmId: number;
  margWithDrrTargetMarg: number;
}

interface WbUnitMargWithDrrCalculatorResponseDto {
  nmId: number;
  margWithDrrTargetMarg: number;
  margWithDrrCurrentDrr: number | null;
  margWithDrrMaxCpm: number | null;
  margWithDrrMaxCpc: number | null;
}

export async function POST(request: NextRequest) {
  try {
    const body: WbUnitMargWithDrrCalculatorRequestDto = await request.json();

    const response: WbUnitMargWithDrrCalculatorResponseDto = {
      nmId: body.nmId,
      margWithDrrTargetMarg: body.margWithDrrTargetMarg,
      margWithDrrCurrentDrr: 0.19,
      margWithDrrMaxCpm: 420,
      margWithDrrMaxCpc: 4.2,
    };

    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error('Error processing marg-with-drr request:', error);

    return new Response('Error processing request', { status: 500 });
  }
}
