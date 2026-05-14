'use client';

import type { BillingCabinet } from '@/entities/cabinet';
import { tabStatusBadge } from '../lib/cabinetSubscriptionUi';

interface Props {
  cabinets: BillingCabinet[];
  activeSid: string;
  onChange: (sid: string) => void;
}

export const CabinetTabs = ({ cabinets, activeSid, onChange }: Props) => (
  <div
    className="mb-6 flex flex-wrap gap-2 border-b border-gray-200 pb-3"
    role="tablist"
    aria-label="Кабинеты"
  >
    {cabinets.map((cabinet) => {
      const isActive = cabinet.sid === activeSid;
      const badge = tabStatusBadge(cabinet);

      return (
        <button
          key={cabinet.sid}
          type="button"
          role="tab"
          aria-selected={isActive}
          onClick={() => onChange(cabinet.sid)}
          className={`inline-flex min-h-10 items-center gap-2 rounded-t-md border border-b-0 px-3 py-2 text-left text-sm font-medium transition-colors ${
            isActive
              ? 'border-gray-200 bg-white text-primary-600'
              : 'border-transparent bg-gray-50 text-gray-700 hover:bg-gray-100'
          }`}
        >
          <span className="max-w-40 truncate">{cabinet.name}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-2xs font-normal ${
              isActive ? 'bg-primary-clarity-light text-primary-700' : 'bg-gray-200 text-gray-700'
            }`}
          >
            {badge}
          </span>
        </button>
      );
    })}
  </div>
);
