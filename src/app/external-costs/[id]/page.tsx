import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import React from 'react';
import { Button } from '@/shared/ui/button';
import PlusIcon from '@/icons/PlusIcon';

export default function ExternalCostsPage() {
  return (
    <LayoutTablePage>
      <div className="py-page-padding-y px-4 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Внешние расходы</h1>

        <div className="flex-1 h-full flex flex-col">
          <div className="relative mt-1.25 border border-gray-600 rounded-[9px] h-full overflow-hidden flex flex-col">
            <div className="py-3 px-4 flex justify-between border-b border-b-gray-300">
              <Button className="w-38" size="sm">
                <PlusIcon />
                <span className="ml-1.5 text-xs font-medium">Добавить расходы</span>
              </Button>
            </div>
            <div className="overflow-hidden flex-1 flex flex-col"></div>
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}
