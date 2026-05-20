import type { TariffKey } from '@/entities/tariff';

export interface PromoCode {
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  firstPaymentOnly: boolean;
  tariffKey: TariffKey | null;
}

export interface PromoValidationResult {
  valid: boolean;
  promo: PromoCode | null;
  error?: string;
}
