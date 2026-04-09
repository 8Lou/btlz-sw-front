'use client';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import React from 'react';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { JamHeaderFilters } from '@/app/jam/[id]/ui/JamHeaderFilters';
import { useJamPeriod } from '@/app/jam/[id]/model/useJamPeriod';

export default function JamPage() {
  const workspaceId = useWorkspaceId();
  const {
    selectedFromDate,
    selectedToDate,
    minDate,
    maxDate,
    handleDateFromChange,
    handleDateToChange,
    handlePresetChange,
  } = useJamPeriod(workspaceId);

  return (
    <LayoutTablePage>
      <div className="px-4 pb-2.5 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Джем</h1>
        <div className="flex-1 h-full flex flex-col min-h-0">
          <div className="relative mt-1.25 border border-gray-600 rounded-[9px] h-full overflow-hidden flex flex-col min-h-0">
            <JamHeaderFilters
              dateFrom={selectedFromDate}
              dateTo={selectedToDate}
              minDate={minDate ?? undefined}
              maxDate={maxDate ?? undefined}
              onDateFromChange={handleDateFromChange}
              onDateToChange={handleDateToChange}
              onPresetChange={handlePresetChange}
            />
            <div className="overflow-hidden flex-1 flex flex-col min-h-0">Jam table</div>
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}
