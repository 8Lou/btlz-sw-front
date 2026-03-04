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

const wbCalculatorApi = new WbCalculatorApi();

export const useCalcDrr = () =>
  useMutation<DrrCalculatorResponse, Error, DrrCalculatorRequest>({
    mutationFn: (data) => wbCalculatorApi.calcDrr(data),
  });

export const useCalcWithAdv = () =>
  useMutation<WithAdvCalculatorResponse, Error, WithAdvCalculatorRequest>({
    mutationFn: (data) => wbCalculatorApi.calcWithAdv(data),
  });

export const useCalcMargWithoutDrr = () =>
  useMutation<MargWithoutDrrCalculatorResponse, Error, MargWithoutDrrCalculatorRequest>({
    mutationFn: (data) => wbCalculatorApi.calcMargWithoutDrr(data),
  });

export const useCalcMargWithDrr = () =>
  useMutation<MargWithDrrCalculatorResponse, Error, MargWithDrrCalculatorRequest>({
    mutationFn: (data) => wbCalculatorApi.calcMargWithDrr(data),
  });
