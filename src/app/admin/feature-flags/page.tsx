'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import {
  FLAG_REGISTRY,
  isFlagAllowedByEnv,
  useCanAccessFeatureFlagsAdmin,
  useFeatureFlagStore,
  type FeatureFlagCategory,
  type FeatureFlagKey,
} from '@/features/feature-flags';
import { SimpleTable, type SimpleTableColumn } from '@/shared/ui/simple-table/SimpleTable';
import Button from '@/shared/ui/button/Button';
import Spinner from '@/shared/ui/spinner/Spinner';
import { routes } from '@/routes/routes';

type CategoryFilter = FeatureFlagCategory | 'all';

interface FlagRow {
  registryKey: FeatureFlagKey;
  flagKey: string;
  label: string;
  description: string;
  category: FeatureFlagCategory;
  enabled: boolean;
}

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: 'Все',
  page: 'Страницы',
  feature: 'Фичи',
};

const buildRows = (flags: Record<string, boolean>): FlagRow[] =>
  (Object.entries(FLAG_REGISTRY) as [FeatureFlagKey, (typeof FLAG_REGISTRY)[FeatureFlagKey]][])
    .filter(([, def]) => def.category !== 'feature' || isFlagAllowedByEnv(def))
    .map(([registryKey, def]) => ({
      registryKey,
      flagKey: def.key,
      label: def.label,
      description: def.description,
      category: def.category,
      enabled: flags[def.key] ?? def.defaultValue,
    }));

const FeatureFlagsPage = () => {
  const router = useRouter();
  const { isAuth, isLoading: authLoading } = useAuth();
  const { flags, isLoaded, update } = useFeatureFlagStore();
  const { showToast } = useToast();
  const hasAccess = useCanAccessFeatureFlagsAdmin();
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [updatingKeys, setUpdatingKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && !isAuth) {
      router.push(routes.LOGIN);
    }
  }, [authLoading, isAuth, router]);

  if (authLoading || !isLoaded) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Spinner />
      </div>
    );
  }

  if (!isAuth || !hasAccess) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-gray-500 text-sm">Нет доступа</p>
      </div>
    );
  }

  const allRows = buildRows(flags);
  const rows =
    categoryFilter === 'all' ? allRows : allRows.filter((r) => r.category === categoryFilter);

  const handleToggle = async (row: FlagRow) => {
    setUpdatingKeys((prev) => new Set(prev).add(row.flagKey));
    const saved = await update(row.flagKey, !row.enabled);

    if (!saved) {
      showToast(
        'Не удалось сохранить флаг. Проверьте авторизацию и права администратора.',
        ToastType.Error,
      );
    }

    setUpdatingKeys((prev) => {
      const next = new Set(prev);

      next.delete(row.flagKey);

      return next;
    });
  };

  const columns: SimpleTableColumn<FlagRow>[] = [
    {
      key: 'label',
      title: 'Название',
      width: 180,
      render: (row) => <span className="font-medium text-sm">{row.label}</span>,
    },
    {
      key: 'category',
      title: 'Категория',
      width: 120,
      render: (row) => (
        <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-600">
          {row.category === 'page' ? 'Страница' : 'Фича'}
        </span>
      ),
    },
    {
      key: 'description',
      title: 'Описание',
      width: '100%',
      render: (row) => <span className="text-sm text-gray-500">{row.description}</span>,
    },
    {
      key: 'enabled',
      title: 'Статус',
      width: 140,
      align: 'center',
      render: (row) => (
        <Button
          variant={row.enabled ? 'primary' : 'outline'}
          size="xs"
          loading={updatingKeys.has(row.flagKey)}
          onClick={() => handleToggle(row)}
        >
          {row.enabled ? 'Включено' : 'Выключено'}
        </Button>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-[960px]">
      <h1 className="text-xl font-semibold mb-1">Фича-флаги</h1>
      <p className="text-sm text-gray-500 mb-5">
        Управление доступностью разделов и функций для всех пользователей
      </p>

      <div className="flex gap-2 mb-4">
        {(Object.entries(CATEGORY_LABELS) as [CategoryFilter, string][]).map(([value, label]) => (
          <Button
            key={value}
            variant={categoryFilter === value ? 'primary' : 'outline'}
            size="xs"
            onClick={() => setCategoryFilter(value)}
          >
            {label}
          </Button>
        ))}
      </div>

      <SimpleTable<FlagRow>
        columns={columns}
        data={rows}
        rowKey={(row) => row.flagKey}
        emptyText="Нет флагов"
      />
    </div>
  );
};

export default FeatureFlagsPage;
