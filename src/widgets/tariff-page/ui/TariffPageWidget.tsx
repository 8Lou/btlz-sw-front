'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { TabsNav, type TariffPageSubtab } from './TabsNav';

const isTariffPageSubtab = (v: string | null): v is TariffPageSubtab =>
  v === 'tariff' || v === 'history' || v === 'documents';

const normalizeSubtab = (raw: string | null): TariffPageSubtab =>
  isTariffPageSubtab(raw) ? raw : 'tariff';

const placeholderCopy: Record<TariffPageSubtab, string> = {
  tariff: 'Тариф',
  history: 'История',
  documents: 'Документы',
};

interface Props {
  workspaceId?: string;
}

export const TariffPageWidget = ({ workspaceId }: Props) => {
  const searchParams = useSearchParams();
  const subtab = useMemo(() => normalizeSubtab(searchParams.get('subtab')), [searchParams]);
  const title = placeholderCopy[subtab];

  return (
    <div className="py-2">
      <TabsNav workspaceId={workspaceId} activeSubtab={subtab} />
      <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50/80 px-6 py-10 text-center">
        <p className="text-base font-semibold text-primary-600">{title}</p>
        <p className="mt-2 text-sm text-gray-600">Скоро</p>
      </div>
    </div>
  );
};
