import { getAuthHeaders, handleResponse } from '@/api/api';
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

// TODO: заменить на реальный URL API
// import { API_URL } from '@/api/api';
const API_URL = typeof window !== 'undefined' ? window.origin + '/api-mock' : '/api-mock'; // + (process.env.NEXT_PUBLIC_API_URL?.replace('api', 'api-mock') || '');

export class WbCalculatorApi {
  async calcDrr(data: DrrCalculatorRequest): Promise<DrrCalculatorResponse> {
    const res = await fetch(`${API_URL}/wb-calculator/drr`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return handleResponse<DrrCalculatorResponse>(res);
  }

  async calcWithAdv(data: WithAdvCalculatorRequest): Promise<WithAdvCalculatorResponse> {
    const res = await fetch(`${API_URL}/wb-calculator/with-adv`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return handleResponse<WithAdvCalculatorResponse>(res);
  }

  async calcMargWithoutDrr(
    data: MargWithoutDrrCalculatorRequest,
  ): Promise<MargWithoutDrrCalculatorResponse> {
    const res = await fetch(`${API_URL}/wb-calculator/marg-without-drr`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return handleResponse<MargWithoutDrrCalculatorResponse>(res);
  }

  async calcMargWithDrr(
    data: MargWithDrrCalculatorRequest,
  ): Promise<MargWithDrrCalculatorResponse> {
    const res = await fetch(`${API_URL}/wb-calculator/marg-with-drr`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return handleResponse<MargWithDrrCalculatorResponse>(res);
  }
}
