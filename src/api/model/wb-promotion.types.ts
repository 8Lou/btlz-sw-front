export interface CreatePromotionByDateNmIdItem {
  workspaceId: string;
  sid: string;
  date: string;
  nmId: string;
  count: number;
  priceWithSpp: number;
  promosCosts: number;
  comment?: string;
  contractor?: string;
  review?: boolean;
  cashback?: boolean;
}
