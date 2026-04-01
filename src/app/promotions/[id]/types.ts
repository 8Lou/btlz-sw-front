export interface CreateWbPromotionBaseRequestDto {
  sid?: string;
  promosType: number;
  promoProductCost: number;
  promoBuyoutCost: number;
  comment?: string;
  contractor?: string;
  review?: boolean;
  cashback?: boolean;
}

export interface CreateWbPromotionWithSridRequestDto extends CreateWbPromotionBaseRequestDto {
  srid: string;
  date?: never;
  nmId?: never;
  count?: never;
  priceWithSpp?: never;
}

export interface CreateWbPromotionWithoutSridRequestDto extends CreateWbPromotionBaseRequestDto {
  srid?: undefined;
  date: string;
  nmId: number;
  count: number;
  priceWithSpp: number;
}

export type CreateWbPromotionRequestDto =
  | CreateWbPromotionWithSridRequestDto
  | CreateWbPromotionWithoutSridRequestDto;

export interface UpdateWbPromotionRequestDto {
  date?: string;
  nmId?: number;
  count?: number;
  priceWithSpp?: number;
  promosType?: number;
  promoProductCost?: number;
  promoBuyoutCost?: number;
  comment?: string;
  contractor?: string;
  review?: boolean;
  cashback?: boolean;
}

export interface UpdateWbPromotionResponseDto {
  item: WbPromotionItemResponseDto;
}

export interface DeleteWbPromotionResponseDto {
  success: boolean;
}

export interface CreateWbPromotionResponseDto {
  item: WbPromotionItemResponseDto;
}

export interface WbPromotionItemResponseDto {
  id: string;
  srid: string | null;
  barcode: string | null;
  vendorCode: string | null;
  title: string | null;
  brand: string | null;
  subjectName: string | null;
  date: string | null;
  nmId: number | null;
  count: number | null;
  photoUrl: string | null;
  priceWithSpp: number | null;
  promosType: number | null;
  promoProductCost: number | null;
  promoBuyoutCost: number | null;
  promoTotalCost: number | null;
  comment: string | null;
  contractor: string | null;
  review: boolean | null;
  cashback: boolean | null;
  isReturned: boolean | null;
  spp: number | null;
  priceWithoutSpp: number | null;
  sum: number | null;
  sid: string | null;
}

export type PromotionRow = WbPromotionItemResponseDto;

export interface PromotionData {
  items: WbPromotionItemResponseDto[];
}
