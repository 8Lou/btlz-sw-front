'use client';

import React from 'react';
import Button from '../../../shared/ui/button/Button';
import { Filter, Download } from 'lucide-react';

type ToastType = 'error' | 'access' | 'info' | 'warning';

interface UnitActionButtonsProps {
  hasActiveFilters: boolean;
  isFiltersVisible: boolean;
  filters: {
    nmId?: number;
    brand?: string;
    subjectName?: string;
    vendorCode?: string;
    tags?: string;
    sebesRub?: boolean;
    fulfillment?: boolean;
  };
  selectedCabinetSid: string | null;
  showToast: (message: string, type?: ToastType) => void;
  setIsFiltersVisible: (visible: boolean) => void;
  setIsImportModalOpen: (open: boolean) => void;
  setIsImportModalEditOpen: (open: boolean) => void;
}

export function UnitActionButtons({
  hasActiveFilters,
  isFiltersVisible,
  filters,
  selectedCabinetSid,
  showToast,
  setIsFiltersVisible,
  setIsImportModalOpen,
  setIsImportModalEditOpen,
}: UnitActionButtonsProps) {
  return (
    <>
      <Button
        variant={hasActiveFilters ? "primary" : "outline"}
        onClick={() => {
          setIsFiltersVisible(!isFiltersVisible);
        }}
      >
        <Filter size={16} className="mr-2"/>
        {isFiltersVisible ? 'Скрыть фильтры' : 'Показать фильтры'}
        {hasActiveFilters && (
          <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
            {Object.values(filters).filter(value => value !== undefined && value !== '').length}
          </span>
        )}
      </Button>

      <Button
        variant="outline"
        onClick={() => {
          if (!selectedCabinetSid) {
            showToast('Выберите кабинет', 'error');
            return;
          }
          setIsImportModalOpen(true);
        }}>
        <Download size={16}/>
        Добавить новые товары
      </Button>

      <Button
        variant="outline"
        onClick={() => {
          if (!selectedCabinetSid) {
            showToast('Выберите кабинет', 'error');
            return;
          }
          setIsImportModalEditOpen(true);
        }}>
        <Download size={16}/>
        Редактировать существующие товары
      </Button>
    </>
  );
}
