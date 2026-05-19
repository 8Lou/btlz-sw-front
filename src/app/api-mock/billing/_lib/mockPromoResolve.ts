import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode, PromoValidationResult } from '@/entities/billing-promo/model/types';

const PROMO_CODE_WELCOME10 = 'WELCOME10';
const PROMO_CODE_SAVE1000 = 'SAVE1000';

const stubWelcome10 = (): PromoCode => ({
  code: PROMO_CODE_WELCOME10,
  discountType: 'percent',
  discountValue: 10,
  firstPaymentOnly: false,
  tariffKey: null,
});

const stubSave1000 = (): PromoCode => ({
  code: PROMO_CODE_SAVE1000,
  discountType: 'fixed',
  discountValue: 1000,
  firstPaymentOnly: true,
  tariffKey: null,
});

function isFirstPaymentCabinet(cabinet: BillingCabinet): boolean {
  if (!cabinet.activeSubscription) return true;

  return cabinet.activeSubscription.tariff === 'trial';
}

export function mockResolvePromo(codeRaw: string, cabinet: BillingCabinet): PromoValidationResult {
  const code = codeRaw.trim().toUpperCase();

  if (code === '') {
    return { valid: false, promo: null, error: 'Введите промокод' };
  }

  if (code === PROMO_CODE_WELCOME10) {
    return { valid: true, promo: stubWelcome10() };
  }

  if (code === PROMO_CODE_SAVE1000) {
    if (!isFirstPaymentCabinet(cabinet)) {
      return { valid: false, promo: null, error: 'Промокод только для первого платежа' };
    }

    return { valid: true, promo: stubSave1000() };
  }

  return { valid: false, promo: null, error: 'Промокод не найден' };
}

export function mockPromoForOrderCode(
  codeRaw: string | undefined,
  cabinet: BillingCabinet,
): PromoCode | null {
  if (codeRaw === undefined || codeRaw === '') return null;

  const r = mockResolvePromo(codeRaw, cabinet);

  return r.valid && r.promo ? r.promo : null;
}
