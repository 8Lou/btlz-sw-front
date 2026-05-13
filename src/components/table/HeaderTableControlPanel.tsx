import { TableControlPanelProps } from '@/components/table/types/types';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useCabinets } from '@/hooks/useCabinets';
import Modal from '@/shared/ui/modal/Modal';
import { Select } from '@/shared/ui/select/Select';
import Spinner from '@/shared/ui/spinner/Spinner';
import { LucideSettings } from '@/icons';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Row } from '../baseTable/types';
import { PRODUCT_IMAGE_URL_SUFFIX } from '@/shared/consts/productImage';

export const HeaderTableControlPanel = <TRow extends Row>({
  pageName,
  buttons,
  filters,
  selectedCabinetSid,
  setSelectedCabinetSid,
  tableDataLength = 0,
  columns = [],
  hiddenColumns = new Set(),
  handleColumnToggle,
  workspaceError,
  russianColumnsNames,
  itemsPerPage = 100,
  setItemsPerPage,
  productImage,
  productName,
}: TableControlPanelProps<TRow>) => {
  const [isFilterPopupOpen, setIsFilterPopupOpen] = useState(false);
  const { workspace } = useWorkspace();
  const { cabinets, loading: cabinetsLoading } = useCabinets();

  useEffect(() => {
    try {
      const savedSid = localStorage.getItem('wb:lastSid');

      if (savedSid && !selectedCabinetSid) {
        setSelectedCabinetSid(savedSid);
      }
    } catch (e) {
      console.warn('Failed to restore cabinet sid from localStorage:', e);
    }
  }, [selectedCabinetSid, setSelectedCabinetSid]);

  useEffect(() => {
    if (cabinets.length > 0 && !selectedCabinetSid) {
      const firstCabinetSid = cabinets[0].sid;

      setSelectedCabinetSid(firstCabinetSid);

      try {
        localStorage.setItem('wb:lastSid', String(firstCabinetSid));
      } catch (e) {
        console.warn('Failed to save cabinet sid to localStorage:', e);
      }
    }
  }, [cabinets, selectedCabinetSid, setSelectedCabinetSid]);

  useEffect(() => {
    if (selectedCabinetSid) {
      try {
        localStorage.setItem('wb:lastSid', String(selectedCabinetSid));
      } catch (e) {
        console.warn('Failed to save cabinet sid to localStorage:', e);
      }
    }
  }, [selectedCabinetSid]);

  const handleFilterButtonClick = () => {
    setIsFilterPopupOpen(!isFilterPopupOpen);
  };

  return (
    <>
      <div>
        <div className="mx-6">
          <div className="ml-4 mt-4 flex items-center gap-4">
            <div className="flex items-center gap-1">
              <h1 className="text-2xl font-semibold">{pageName}</h1>
              {workspaceError && <span className="text-red-500">{workspaceError}</span>}
            </div>
            {productImage && productName && (
              <div className="flex items-center gap-3">
                <Image
                  src={productImage + PRODUCT_IMAGE_URL_SUFFIX}
                  alt="Товар"
                  className="w-12 h-12 object-cover rounded border border-gray-200"
                  width={48}
                  height={48}
                  unoptimized
                />
                <span className="text-lg font-medium text-gray-700">{productName}</span>
              </div>
            )}
          </div>
          <div className="m-4 flex gap-4 justify-start">
            {!workspace || cabinetsLoading ? (
              <Spinner />
            ) : (
              <Select
                value={String(selectedCabinetSid)}
                onChange={(val: string) => {
                  setSelectedCabinetSid(val);
                }}
                options={cabinets.map((cab) => String(cab.sid))}
                renderOption={(sid: string) => {
                  const cab = cabinets.find((c) => String(c.sid) === sid);

                  return cab ? cab.name : sid;
                }}
                placeholder="Выберите кабинет"
              />
            )}
            {setItemsPerPage && (
              <Select
                value={String(itemsPerPage)}
                onChange={(val: string) => {
                  setItemsPerPage(Number(val));
                }}
                options={['10', '50', '100', '500']}
                renderOption={(val: string) => `${val} товаров`}
                placeholder="Товаров на странице"
              />
            )}
            <>{buttons}</>
          </div>
          {filters}
          {tableDataLength > 0 && handleFilterButtonClick && (
            <div
              className="flex text-center gap-2 items-center cursor-pointer m-4 text-blue-500 absolute top-14 right-6"
              onClick={handleFilterButtonClick}
            >
              <LucideSettings size={16} />
              Настроить колонки
            </div>
          )}
        </div>
      </div>
      <Modal
        isOpen={isFilterPopupOpen || false}
        onClose={() => handleFilterButtonClick?.()}
        title="Настройка колонок"
      >
        <div className="flex flex-col space-y-6 max-h-[60vh] overflow-y-auto pr-2">
          {Array.from({ length: Math.ceil(columns.length / 10) }).map((_, groupIndex) => (
            <div key={groupIndex} className="flex flex-col space-y-2">
              {columns.slice(groupIndex * 10, (groupIndex + 1) * 10).map((column) => (
                <label
                  key={column}
                  className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                >
                  <input
                    type="checkbox"
                    checked={!hiddenColumns.has(column)}
                    onChange={() => handleColumnToggle?.(column)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm">
                    {!russianColumnsNames || russianColumnsNames[column] || column}
                  </span>
                </label>
              ))}
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
};
