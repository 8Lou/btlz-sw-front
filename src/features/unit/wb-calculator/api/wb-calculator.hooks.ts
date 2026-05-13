'use client';

import { useMutation } from '@tanstack/react-query';
import {
  DrrCalculatorRequest,
  DrrCalculatorResponse,
  MargWithDrrCalculatorRequest,
  MargWithDrrCalculatorResponse,
  MargWithoutDrrCalculatorRequest,
  MargWithoutDrrCalculatorResponse,
  WithAdvCalculatorRequest,
  WithAdvCalculatorResponse,
} from '../model/wb-calculator.types';
import { WbCalculatorApi } from './wb-calculator.api';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';

const wbCalculatorApi = new WbCalculatorApi();

class WorkspaceIdMissingError extends Error {}

export const useCalcDrr = () => {
  const workspaceId = useWorkspaceId();

  if (!workspaceId) {
    throw new WorkspaceIdMissingError();
  }

  return useMutation<DrrCalculatorResponse, Error, DrrCalculatorRequest>({
    mutationFn: (data) => wbCalculatorApi.calcDrr(workspaceId, data),
  });
};

export const useCalcWithAdv = () => {
  const workspaceId = useWorkspaceId();

  if (!workspaceId) {
    throw new WorkspaceIdMissingError();
  }

  return useMutation<WithAdvCalculatorResponse, Error, WithAdvCalculatorRequest>({
    mutationFn: (data) => wbCalculatorApi.calcWithAdv(workspaceId, data),
  });
};

export const useCalcMargWithoutDrr = () => {
  const workspaceId = useWorkspaceId();

  if (!workspaceId) {
    throw new WorkspaceIdMissingError();
  }

  return useMutation<MargWithoutDrrCalculatorResponse, Error, MargWithoutDrrCalculatorRequest>({
    mutationFn: (data) => wbCalculatorApi.calcMargWithoutDrr(workspaceId, data),
  });
};

export const useCalcMargWithDrr = () => {
  const workspaceId = useWorkspaceId();

  if (!workspaceId) {
    throw new WorkspaceIdMissingError();
  }

  return useMutation<MargWithDrrCalculatorResponse, Error, MargWithDrrCalculatorRequest>({
    mutationFn: (data) => wbCalculatorApi.calcMargWithDrr(workspaceId, data),
  });
};
