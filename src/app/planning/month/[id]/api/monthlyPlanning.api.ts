import { API_URL, getAuthHeaders, handleResponse } from '@/api/api';
import { MonthlyPlanningFilters, MonthlyPlanningResponse } from '../model/types';

export async function getMonthlyPlanningData(
  workspaceId: number,
  filters?: MonthlyPlanningFilters,
): Promise<MonthlyPlanningResponse> {
  const url = new URL(`${API_URL}/planning/month`);
  url.searchParams.append('workspaceId', workspaceId.toString());

  if (filters?.month) {
    url.searchParams.append('month', filters.month.toString());
  }

  if (filters?.isWeeklyCalculation) {
    url.searchParams.append('isWeeklyCalculation', 'true');
  }

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  return handleResponse<MonthlyPlanningResponse>(res);
}
