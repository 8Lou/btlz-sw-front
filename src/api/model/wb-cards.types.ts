export interface WbCardItem {
  nmId: string;
  title: string;
  vendorCode: string;
  brand: string;
  basket: string;
}

export interface WbCardsResponse {
  items: WbCardItem[];
}
