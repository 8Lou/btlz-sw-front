import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTaxRates, saveTaxRates, type TaxRateMonthData } from './tax-rate.api';

const TAX_RATE_QUERY_KEY = 'wb-tax-rate';

export function useTaxRateQuery(
  workspaceId: string | undefined,
  sid: string | undefined,
  year: number,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: [TAX_RATE_QUERY_KEY, workspaceId, sid, year],
    queryFn: () => getTaxRates(workspaceId!, sid!, year),
    enabled: (options?.enabled ?? true) && !!workspaceId && !!sid,
  });
}

export function useSaveTaxRateMutation(workspaceId: string | undefined, sid: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ year, months }: { year: number; months: TaxRateMonthData[] }) =>
      saveTaxRates(workspaceId!, sid!, year, months),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [TAX_RATE_QUERY_KEY, workspaceId, sid, variables.year],
      });
    },
  });
}
