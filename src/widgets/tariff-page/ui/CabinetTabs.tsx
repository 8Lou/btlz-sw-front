'use client';

import clsx from 'clsx';
import type { BillingCabinet } from '@/entities/cabinet';
import { SegmentTabs } from '@/shared/ui/segment-tabs';
import { tabStatusMeta } from '../lib/cabinetSubscriptionUi';

interface Props {
  cabinets: BillingCabinet[];
  activeSid: string;
  onChange: (sid: string) => void;
}

export const CabinetTabs = ({ cabinets, activeSid, onChange }: Props) => {
  if (cabinets.length === 0) return null;

  const options = cabinets.map((cabinet) => {
    const isActive = cabinet.sid === activeSid;
    const meta = tabStatusMeta(cabinet, isActive);

    return {
      id: cabinet.sid,
      label: <span className="max-w-48 truncate">{cabinet.name}</span>,
      trailing: (
        <span className={clsx('rounded px-1.5 py-0.5 text-xs font-semibold', meta.badgeClass)}>
          {meta.label}
        </span>
      ),
    };
  });

  return (
    <SegmentTabs options={options} activeId={activeSid} onSelect={onChange} ariaLabel="Кабинеты" />
  );
};
