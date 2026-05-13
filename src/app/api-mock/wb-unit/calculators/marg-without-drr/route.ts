import { NextRequest, NextResponse } from 'next/server';

interface WbUnitMargWithoutDrrCalculatorRequestDto {
  nmId: number;
  margWithoutDrrTargetMarg: number;
}

interface WbUnitMargWithoutDrrCalculatorResponseDto {
  nmId: number;
  margWithoutDrrTargetMarg: number;
  margWithoutDrrPriceWithoutSpp: number | null;
  margWithoutDrrPriceWithSpp: number | null;
  margWithoutDrrProfit: number | null;
  margWithoutDrrRoi: number | null;
}

export async function POST(request: NextRequest) {
  try {
    const body: WbUnitMargWithoutDrrCalculatorRequestDto = await request.json();

    const response: WbUnitMargWithoutDrrCalculatorResponseDto = {
      nmId: body.nmId,
      margWithoutDrrTargetMarg: body.margWithoutDrrTargetMarg,
      margWithoutDrrPriceWithoutSpp: 3500,
      margWithoutDrrPriceWithSpp: 3150,
      margWithoutDrrProfit: 875,
      margWithoutDrrRoi: 0.45,
    };

    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error('Error processing marg-without-drr request:', error);

    return new Response('Error processing request', { status: 500 });
  }
}
