import { NextRequest, NextResponse } from 'next/server';

interface WbUnitWithAdvCalculatorRequestDto {
  nmId: number;
  drr: number;
}

interface WbUnitWithAdvCalculatorResponseDto {
  nmId: number;
  drr: number;
  orderPromoPrice: number | null;
  costPerBuyout: number | null;
  expensesWithAdv: number | null;
  profitWithAdv: number | null;
  margWithAdv: number | null;
  roiWithAdv: number | null;
  forPayWithAdv: number | null;
}

export async function POST(request: NextRequest) {
  try {
    const body: WbUnitWithAdvCalculatorRequestDto = await request.json();

    const response: WbUnitWithAdvCalculatorResponseDto = {
      nmId: body.nmId,
      drr: body.drr,
      orderPromoPrice: 250,
      costPerBuyout: 310,
      expensesWithAdv: 420.5,
      profitWithAdv: 180.75,
      margWithAdv: 0.24,
      roiWithAdv: 0.35,
      forPayWithAdv: 920.3,
    };

    return NextResponse.json(response);
  } catch (error: unknown) {
    console.error('Error processing with-adv calculation request:', error);

    return new Response('Error processing request', { status: 500 });
  }
}
