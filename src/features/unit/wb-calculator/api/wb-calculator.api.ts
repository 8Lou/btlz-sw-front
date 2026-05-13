import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';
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

const BASE_URL = `${API_URL}/wb-unit/calculators`;

// TODO: Придумать более адекватный способ проброса workspaceId (проблема повсеместна во всем проекте)
// Специально оставил проблемы с DRY, чтобы при рефакторинге не надо было удалять лишние функции, а только убрать workspaceId из аргументов
export class WbCalculatorApi {
  async calcDrr(workspaceId: number, data: DrrCalculatorRequest): Promise<DrrCalculatorResponse> {
    const res = await fetch(
      `${BASE_URL}/drr?${  new URLSearchParams({ workspaceId: workspaceId.toString() })}`,
      {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    );

    return handleResponse<DrrCalculatorResponse>(res);
  }

  async calcWithAdv(
    workspaceId: number,
    data: WithAdvCalculatorRequest,
  ): Promise<WithAdvCalculatorResponse> {
    const res = await fetch(
      `${BASE_URL}/with-adv?${  new URLSearchParams({ workspaceId: workspaceId.toString() })}`,
      {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    );

    return handleResponse<WithAdvCalculatorResponse>(res);
  }

  async calcMargWithoutDrr(
    workspaceId: number,
    data: MargWithoutDrrCalculatorRequest,
  ): Promise<MargWithoutDrrCalculatorResponse> {
    const res = await fetch(
      `${BASE_URL}/marg-without-drr?${ 
        new URLSearchParams({ workspaceId: workspaceId.toString() })}`,
      {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    );

    return handleResponse<MargWithoutDrrCalculatorResponse>(res);
  }

  async calcMargWithDrr(
    workspaceId: number,
    data: MargWithDrrCalculatorRequest,
  ): Promise<MargWithDrrCalculatorResponse> {
    const res = await fetch(
      `${BASE_URL}/marg-with-drr?${  new URLSearchParams({ workspaceId: workspaceId.toString() })}`,
      {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    );

    return handleResponse<MargWithDrrCalculatorResponse>(res);
  }
}
