'use client';

import { useMutation } from '@tanstack/react-query';

import { validatePromo } from './billing-promo.api';

export function useValidatePromo() {
  return useMutation({
    mutationFn: ({ code, cabinetId }: { code: string; cabinetId: string }) =>
      validatePromo(code, cabinetId),
  });
}
