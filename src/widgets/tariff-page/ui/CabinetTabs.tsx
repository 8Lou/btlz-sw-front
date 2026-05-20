'use client';

import clsx from 'clsx';
import type { BillingCabinet } from '@/entities/cabinet';
import { tabStatusMeta } from '../lib/cabinetSubscriptionUi';

interface Props {
  cabinets: BillingCabinet[];
  activeSid: string;
  onChange: (sid: string) => void;
}

export const CabinetTabs = ({ cabinets, activeSid, onChange }: Props) => {
  if (cabinets.length === 0) return null;

  const handleCabinetSelect = (sid: string) => {
    onChange(sid);
  };

  return (
    <div
      className="mb-4 inline-flex max-w-full flex-wrap rounded-xl bg-white p-1 shadow-sm"
      role="tablist"
      aria-label="Кабинеты"
    >
      {cabinets.map((cabinet) => {
        const isActive = cabinet.sid === activeSid;
        const meta = tabStatusMeta(cabinet, isActive);

        const handleClick = () => {
          handleCabinetSelect(cabinet.sid);
        };

        return (
          <button
            key={cabinet.sid}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={handleClick}
            className={clsx(
              'inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm transition-all duration-150',
              isActive
                ? 'bg-primary-500 text-white'
                : 'bg-transparent text-gray-700 hover:bg-primary-light hover:text-primary-500',
            )}
          >
            <span className="max-w-48 truncate">{cabinet.name}</span>
            <span className={clsx('rounded px-1.5 py-0.5 text-xs font-semibold', meta.badgeClass)}>
              {meta.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
