import { UnitRow } from '@/app/unit/[id]/model';
import { Row } from '@tanstack/react-table';
import {
  useCalcDrr,
  useCalcMargWithDrr,
  useCalcMargWithoutDrr,
  useCalcWithAdv,
} from '../api/wb-calculator.hooks';

import { UseMutationResult } from '@tanstack/react-query';

function createHandler<P, R>(
  hook: () => UseMutationResult<R, unknown, P, unknown>,
  getParams: (value: number, row: Row<UnitRow>) => P,
) {
  return (row: Row<UnitRow>) => {
    const { mutate, mutateAsync, ...rest } = hook();

    return {
      mutate: (value: number) => mutate(getParams(value, row)),
      mutateAsync: (value: number) => mutateAsync(getParams(value, row)),
      ...rest,
    };
  };
}

const WB_CALCULATOR_HANDLERS = {
  drrTarget: createHandler(useCalcDrr, (value, row) => ({
    nmId: row.original.nmId,
    drrTarget: value,
  })),
  drr: createHandler(useCalcWithAdv, (value, row) => ({
    nmId: row.original.nmId,
    drr: value,
  })),
  margWithoutDrrTargetMarg: createHandler(useCalcMargWithoutDrr, (value, row) => ({
    nmId: row.original.nmId,
    margWithoutDrrTargetMarg: value,
  })),
  margWithDrrTargetMarg: createHandler(useCalcMargWithDrr, (value, row) => ({
    nmId: row.original.nmId,
    margWithDrrTargetMarg: value,
  })),
} as const;

export const useWbCalculatorHandler = (fieldName: string) => {
  const handler = WB_CALCULATOR_HANDLERS[fieldName as keyof typeof WB_CALCULATOR_HANDLERS];

  if (!handler) {
    throw new Error(`No calculator handler found for field: ${fieldName}`);
  }

  return handler;
};
