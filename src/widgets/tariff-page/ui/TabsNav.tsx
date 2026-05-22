'use client';

import clsx from 'clsx';
import Link from 'next/link';

export type TariffPageSubtab = 'tariff' | 'history' | 'documents';

const TAB_ITEMS: { subtab: TariffPageSubtab; label: string }[] = [
  { subtab: 'tariff', label: 'Тариф' },
  { subtab: 'history', label: 'История' },
  { subtab: 'documents', label: 'Документы' },
];

const buildHref = (workspaceId: string | undefined, subtab: TariffPageSubtab) => {
  const base = workspaceId ? `/settings/${workspaceId}` : '/settings';
  const q = new URLSearchParams({ tab: 'tariff', subtab });

  return `${base}?${q.toString()}`;
};

interface Props {
  workspaceId?: string;
  activeSubtab: TariffPageSubtab;
  showDocumentsTab?: boolean;
}

export const TabsNav = ({ workspaceId, activeSubtab, showDocumentsTab }: Props) => {
  const visibleTabs =
    showDocumentsTab === false ? TAB_ITEMS.filter((row) => row.subtab !== 'documents') : TAB_ITEMS;

  return (
    <nav className="mb-6 flex gap-6 border-b border-gray-200" aria-label="Раздел тарифа">
      {visibleTabs.map(({ subtab, label }) => {
        const isActive = activeSubtab === subtab;

        return (
          <Link
            key={subtab}
            href={buildHref(workspaceId, subtab)}
            className={clsx('-mb-px border-b-2 pb-3 text-sm font-medium transition-colors', {
              'border-primary-600 text-primary-600': isActive,
              'border-transparent text-gray-600 hover:text-gray-900': !isActive,
            })}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
};
