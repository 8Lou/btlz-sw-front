'use client';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import React, { useState } from 'react';
import { Button } from '@/shared/ui/button';
import PlusIcon from '@/icons/PlusIcon';
import Spinner from '@/shared/ui/spinner/Spinner';

export default function PromotionsPage() {
  const [isLoading] = useState(false);

  return (
    <LayoutTablePage>
      <div className="py-page-padding-y px-4 pb-2.5 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Раздачи</h1>

        <div className="flex-1 h-full flex flex-col min-h-0">
          <div className="relative mt-1.25 border border-gray-600 rounded-[9px] h-full overflow-hidden flex flex-col min-h-0">
            <div className="py-3 px-4 flex justify-between border-b border-b-gray-300">
              <Button
                className="w-38"
                size="sm"
                // onClick={}
                // disabled={Boolean(draftRow)}
              >
                <PlusIcon />
                <span className="ml-1.5 text-xs font-medium">Добавить раздачу</span>
              </Button>
            </div>

            <div className="overflow-hidden flex-1 flex flex-col min-h-0">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Spinner />
                </div>
              ) : (
                <div>Table</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}
