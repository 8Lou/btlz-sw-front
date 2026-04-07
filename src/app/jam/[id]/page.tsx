'use client';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import React from 'react';

export function JamPage() {
  return (
    <LayoutTablePage>
      <div className="px-4 pb-2.5 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Джем</h1>
        <div className="flex-1 h-full flex flex-col min-h-0">
          <div className="relative mt-1.25 border border-gray-600 rounded-[9px] h-full overflow-hidden flex flex-col min-h-0">
            <div className="py-3 px-4 flex gap-4 border-b border-b-gray-400">
              <div>date picker</div>
            </div>
            <div className="overflow-hidden flex-1 flex flex-col min-h-0">Jam table</div>
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}

export default JamPage;
