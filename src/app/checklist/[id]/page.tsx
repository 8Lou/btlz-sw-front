'use client';

import { useState } from 'react';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import ProductCard from './ui/product-card/ProductCard';
import { DayPicker } from '@/shared/ui/date-picker';
import { FilterButton } from './ui/filters/FilterButton';

export default function ChecklistPage() {
  const [date, setDate] = useState<Date | null>(null);

  return (
    <LayoutTablePage>
      <div className="py-page-padding-y px-4 h-full flex flex-col">
        <h1 className="pageHeader mt-5">Чек-лист</h1>

        <div className="flex-1 h-full flex flex-col min-h-0">
          <div className="relative mt-1.25 border border-gray-600 rounded-[10px] h-full overflow-hidden flex flex-col min-h-0">
            <div className="py-3 px-4 flex justify-start items-center gap-6">
              <FilterButton />
              {/*TODO мок данные*/}
              <ProductCard title="Костюмы купальные" nmId="219065263" vendorCode="р-001-81" />
              <DayPicker date={date} onDateChange={setDate} />
              <div className="w-36 h-8 bg-primary-light py-1.5 px-4 text-sm rounded-md truncate">
                ООО “Юр. лицо”
              </div>
              <div className="text-sm font-medium">Мужской кожаный ремень</div>
            </div>
          </div>
        </div>
      </div>
    </LayoutTablePage>
  );
}
