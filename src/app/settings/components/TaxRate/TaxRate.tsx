'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useCabinets } from '@/hooks/useCabinets';
import Spinner from '@/shared/ui/spinner/Spinner';
import Button from '@/shared/ui/button/Button';
import Select from '@/shared/ui/atoms/select/Select';
import { ApiError } from '@/api/api';
import { useTaxRateQuery, useSaveTaxRateMutation } from './api/tax-rate.hooks';
import { useTaxRateStore } from './store/useTaxRateStore';
import { QuarterRow } from './QuarterRow';
import YearPicker from './YearPicker';

interface Props {
  workspaceId: string;
}

const MIN_YEAR = 2025;
const QUARTER_LABELS = ['I квартал', 'II квартал', 'III квартал', 'IV квартал'];

type CabinetOption = { value: string; label: string };

const TaxRate = ({ workspaceId }: Props) => {
  const { cabinets, loading: cabinetsLoading } = useCabinets();
  const [selectedSid, setSelectedSid] = useState<string | null>(null);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [fallbackYear, setFallbackYear] = useState<number | null>(null);
  const { showToast } = useToast();

  const { setServerData, setInheritedData, resetDraft, isDirty, getDraftMonths } =
    useTaxRateStore();

  useEffect(() => {
    if (cabinets.length > 0 && !selectedSid) {
      setSelectedSid(cabinets[0].sid);
    }
  }, [cabinets, selectedSid]);

  useEffect(() => {
    setFallbackYear(null);
  }, [year, selectedSid]);

  const { data, isLoading, isError, error } = useTaxRateQuery(
    workspaceId,
    selectedSid ?? undefined,
    year,
  );

  const { data: fallbackData, isLoading: fallbackLoading } = useTaxRateQuery(
    workspaceId,
    selectedSid ?? undefined,
    fallbackYear ?? year,
    { enabled: fallbackYear !== null },
  );

  const saveMutation = useSaveTaxRateMutation(workspaceId, selectedSid ?? undefined);

  const stepFallbackBack = useCallback(
    (fromYear: number) => {
      const prevYear = fromYear - 1;

      if (prevYear >= MIN_YEAR) {
        setFallbackYear(prevYear);
      } else {
        setServerData([]);
        setFallbackYear(null);
      }
    },
    [setServerData],
  );

  useEffect(() => {
    if (!data) return;

    if (data.months.some((month) => month.rate !== null || month.vatRate !== null)) {
      setServerData(data.months);
      setFallbackYear(null);

      return;
    }

    stepFallbackBack(year);
  }, [data, year, setServerData, stepFallbackBack]);

  useEffect(() => {
    if (fallbackYear === null || !fallbackData) return;

    if (fallbackData.months.some((month) => month.rate !== null || month.vatRate !== null)) {
      const sorted = [...fallbackData.months].sort((a, b) => b.month - a.month);
      const lastMonth = sorted[0];

      setInheritedData({
        taxType: lastMonth.taxType,
        rate: lastMonth.rate,
        vatRate: lastMonth.vatRate,
      });
      setFallbackYear(null);

      return;
    }

    stepFallbackBack(fallbackYear);
  }, [fallbackData, fallbackYear, setInheritedData, stepFallbackBack]);

  const handleSave = useCallback(async () => {
    try {
      await saveMutation.mutateAsync({ year, months: getDraftMonths() });
      showToast('Налоговые ставки сохранены', ToastType.Access);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ошибка сохранения';

      showToast(message, ToastType.Error);
    }
  }, [saveMutation, year, getDraftMonths, showToast]);

  const handleCancel = () => resetDraft();

  const handleCabinetChange = (opt: CabinetOption | null) => {
    setSelectedSid(opt?.value ?? null);
  };

  const handleYearChange = (newYear: number) => {
    setYear(newYear);
  };

  const cabinetOptions: CabinetOption[] = cabinets.map((c) => ({
    value: c.sid,
    label: c.name || c.sid,
  }));

  const dirty = isDirty();
  const loading = isLoading || fallbackLoading;

  if (cabinetsLoading) {
    return (
      <div className="flex justify-center p-8 sm:p-12">
        <Spinner />
      </div>
    );
  }

  if (cabinets.length === 0) {
    return (
      <div className="text-center p-6 sm:p-12 text-sm text-gray-500">
        Нет доступных кабинетов. Добавьте токен во вкладке «Токены и кабинеты».
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex flex-col gap-4 sm:gap-6 px-4 sm:px-6 lg:px-8 py-4 border-b border-gray-200">
        <p className="text-base sm:text-lg font-semibold text-gray-900">Налоговая ставка</p>

        <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6">
          <div className="flex flex-col gap-1 w-full sm:w-auto">
            <span className="text-xs text-gray-700">Кабинет</span>
            <div className="w-full sm:w-60">
              <Select
                options={cabinetOptions}
                value={cabinetOptions.find((o) => o.value === selectedSid) ?? null}
                onChange={handleCabinetChange}
                placeholder="Выберите кабинет"
                isMulti={false}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1 w-full sm:w-auto">
            <span className="text-xs text-gray-700">Год</span>
            <YearPicker year={year} onChange={handleYearChange} />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
          <Button
            variant="primary"
            size="md"
            disabled={!dirty || saveMutation.isPending}
            onClick={handleSave}
          >
            {saveMutation.isPending ? 'Сохранение...' : 'Сохранить'}
          </Button>
          {dirty && (
            <Button
              variant="outline"
              size="md"
              onClick={handleCancel}
              disabled={saveMutation.isPending}
            >
              Отмена
            </Button>
          )}
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        {loading ? (
          <div className="flex justify-center p-8 sm:p-12">
            <Spinner />
          </div>
        ) : isError ? (
          <div className="text-center p-8 sm:p-12 text-sm text-gray-700">
            {error instanceof ApiError && error.statusCode === 400
              ? error.message
              : 'Ошибка загрузки данных. Попробуйте обновить страницу.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4].map((quarter) => (
              <QuarterRow key={quarter} quarter={quarter} label={QUARTER_LABELS[quarter - 1]} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaxRate;
