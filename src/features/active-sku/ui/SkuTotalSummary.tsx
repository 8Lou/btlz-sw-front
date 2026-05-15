interface Props {
  totalSkuCount?: number | null;
  isLoading?: boolean;
}

export const SkuTotalSummary = ({ totalSkuCount, isLoading = false }: Props) => {
  const value = isLoading || totalSkuCount == null ? '—' : totalSkuCount;

  return (
    <span className="text-sm text-gray-700 whitespace-nowrap" data-testid="sku-total-summary">
      <span className="text-gray-600">Всего SKU:</span>{' '}
      <span className="font-semibold">{value}</span>
    </span>
  );
};
