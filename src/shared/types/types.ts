export interface IconProps {
  color?: string;
  width?: string | number;
  height?: string | number;
  className?: string;
}

export interface UserRole {
  workspaceId: number;
  role: 'owner' | 'admin';
}

export interface User {
  id: number;
  email: string;
  name: string;
  hasCabinets: boolean;
  workspaceIds: number[];
  roles?: UserRole[];
}

export interface LoginResponse {
  data: {
    access_token: string;
    user: User;
  };
  message: string;
}

export interface ResponseMessage {
  success: boolean;
  message: string;
}

export interface PromotionData {
  srid: string;
  barcode: string;
  vendorCode: string;
  date: string;
  nmId: string;
  count: string;
  priceWithSpp: string;
  promosCosts: string;
  comment: string;
  contractor: string;
  review: boolean;
  cashback: boolean;
  isReturned: boolean;
  spp: string;
  priceWithoutSpp: string;
  sum: string;
  promoTotalCost: string;
  id: string;
  workspaceId: number;
  sid: string;
  updatedAt: string;
  title: string;
  brand: string;
  subjectName: string;
}

export interface AddPromotionsFormData {
  srid?: string;
  sku?: string;
  date?: string;
  count?: string;
  priceWithSpp?: string;
  promosCosts?: string;
  comment?: string;
  contractor?: string;
  review?: boolean;
  cashback?: boolean;
  isReturned?: boolean;
  spp?: string;
  priceWithoutSpp?: string;
  _inputMode?: 'srid' | 'sku';
}

export interface ChecklistItem extends Record<string, string | number | null> {
  id: string;
  nmId: string;
  date: string;
  workspaceId: number;
}

export interface ChecklistPaginationResponse {
  data: ChecklistItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    hasNext: boolean;
  };
}

export enum DESC_ASC {
  DESC = 'DESC',
  ASC = 'ASC',
}
