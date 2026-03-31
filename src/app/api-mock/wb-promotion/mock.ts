import type {
  CreateWbPromotionRequestDto,
  CreateWbPromotionResponseDto,
  DeleteWbPromotionResponseDto,
  PromotionData,
  UpdateWbPromotionRequestDto,
  UpdateWbPromotionResponseDto,
} from '@/app/promotions/[id]/types';

export function getPromotionMockResponse(workspaceId: number): PromotionData {
  return {
    items: [
      {
        id: `promo-${workspaceId}-001`,
        barcode: '2040387754144',
        vendorCode: 'ART-ALPHA-001',
        title: 'Кроссовки мужские Alpha',
        brand: 'RunFast',
        subjectName: 'Обувь',
        date: '2026-03-02',
        nmId: 987654321,
        count: 1,
        priceWithSpp: 2590,
        sid: `SID-${workspaceId}-001`,
        srid: 'SRID-10001',
        photoUrl: null,
        promosType: 1,
        promoProductCost: 450,
        promoBuyoutCost: 120,
        promoTotalCost: 570,
        comment: 'Тестовая раздача с SRID',
        contractor: 'Иван Иванов',
        review: true,
        cashback: false,
        isReturned: false,
        spp: 18,
        priceWithoutSpp: 3159,
        sum: 2590,
      },
      {
        id: `promo-${workspaceId}-002`,
        barcode: '2039001122334',
        vendorCode: 'ART-BETA-002',
        title: 'Футболка оверсайз Beta',
        brand: 'UrbanWave',
        subjectName: 'Одежда',
        sid: `SID-${workspaceId}-002`,
        srid: null,
        photoUrl: null,
        promosType: 2,
        promoProductCost: 380,
        promoBuyoutCost: 90,
        promoTotalCost: 470,
        date: '2026-03-01',
        nmId: 12345678,
        count: 2,
        priceWithSpp: 1990,
        comment: 'Тестовая раздача без SRID',
        contractor: 'Мария Петрова',
        review: false,
        cashback: true,
        isReturned: false,
        spp: 12,
        priceWithoutSpp: 2261,
        sum: 3980,
      },
      {
        id: `promo-${workspaceId}-003`,
        barcode: '2099887766551',
        vendorCode: 'ART-GAMMA-003',
        title: 'Смарт-лампа Gamma',
        brand: 'LightHome',
        subjectName: 'Электроника',
        date: '2026-03-05',
        nmId: 567890123,
        count: 3,
        priceWithSpp: 890,
        sid: `SID-${workspaceId}-003`,
        srid: 'SRID-10003',
        photoUrl: null,
        promosType: 1,
        promoProductCost: 510,
        promoBuyoutCost: 140,
        promoTotalCost: 650,
        comment: 'Ещё одна тестовая запись',
        contractor: 'Тестовый подрядчик',
        review: true,
        cashback: true,
        isReturned: true,
        spp: 9,
        priceWithoutSpp: 978,
        sum: 2670,
      },
    ],
  };
}

export function getUpdatedPromotionMockResponse(
  id: string,
  workspaceId: number,
  payload: UpdateWbPromotionRequestDto,
): UpdateWbPromotionResponseDto {
  const promoProductCost = payload.promoProductCost ?? 450;
  const promoBuyoutCost = payload.promoBuyoutCost ?? 120;

  return {
    item: {
      id,
      srid: null,
      barcode: '2000111122223',
      vendorCode: 'ART-UPDATED-001',
      title: 'Обновленная тестовая раздача',
      brand: 'MockBrand',
      subjectName: 'Тестовая категория',
      date: payload.date ?? '2026-03-10',
      nmId: payload.nmId ?? 998877665,
      count: payload.count ?? 1,
      photoUrl: null,
      priceWithSpp: payload.priceWithSpp ?? 1500,
      promosType: payload.promosType ?? 0,
      promoProductCost,
      promoBuyoutCost,
      promoTotalCost: promoProductCost + promoBuyoutCost,
      comment: payload.comment ?? 'Обновлено из мока',
      contractor: payload.contractor ?? 'Тестовый подрядчик',
      review: payload.review ?? false,
      cashback: payload.cashback ?? false,
      isReturned: false,
      spp: 10,
      priceWithoutSpp: 1667,
      sum: (payload.count ?? 1) * (payload.priceWithSpp ?? 1500),
      sid: `SID-${workspaceId}-UPDATED`,
    },
  };
}

export function getCreatedPromotionMockResponse(
  workspaceId: number,
  payload: CreateWbPromotionRequestDto,
): CreateWbPromotionResponseDto {
  const promoProductCost = payload.promoProductCost ?? 0;
  const promoBuyoutCost = payload.promoBuyoutCost ?? 0;
  const count = 'count' in payload && typeof payload.count === 'number' ? payload.count : 1;
  const priceWithSpp =
    'priceWithSpp' in payload && typeof payload.priceWithSpp === 'number'
      ? payload.priceWithSpp
      : 1500;

  return {
    item: {
      id: `promo-${workspaceId}-created`,
      srid: 'srid' in payload ? (payload.srid ?? null) : null,
      barcode: '2000999888777',
      vendorCode: 'ART-CREATED-001',
      title: 'Новая тестовая раздача',
      brand: 'MockBrand',
      subjectName: 'Тестовая категория',
      date: 'date' in payload ? (payload.date ?? '2026-03-10') : null,
      nmId: 'nmId' in payload ? (payload.nmId ?? null) : null,
      count,
      photoUrl: null,
      priceWithSpp,
      promosType: payload.promosType ?? 0,
      promoProductCost,
      promoBuyoutCost,
      promoTotalCost: promoProductCost + promoBuyoutCost,
      comment: payload.comment ?? 'Создано из мока',
      contractor: payload.contractor ?? 'Тестовый подрядчик',
      review: payload.review ?? false,
      cashback: payload.cashback ?? false,
      isReturned: false,
      spp: 10,
      priceWithoutSpp: 1667,
      sum: count * priceWithSpp,
      sid: payload.sid ?? `SID-${workspaceId}-CREATED`,
    },
  };
}

export function getDeletedPromotionMockResponse(): DeleteWbPromotionResponseDto {
  return { success: true };
}
