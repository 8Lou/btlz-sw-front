interface SkuEmptyStateProps {
  hasSearch: boolean;
}

export const SkuEmptyState = ({ hasSearch }: SkuEmptyStateProps) => (
  <div className="flex items-center justify-center w-full h-full text-sm text-gray-500 text-center">
    {hasSearch ? 'Товары не найдены' : 'Нет доступных товаров'}
  </div>
);
