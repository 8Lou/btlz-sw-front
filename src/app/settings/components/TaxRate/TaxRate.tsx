'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useCabinets } from '@/hooks/useCabinets';
import Spinner from '@/shared/ui/spinner/Spinner';
import Button from '@/shared/ui/button/Button';
import Select from '@/shared/ui/atoms/select/Select';
import { LucideChevronRight } from '@/icons';
import { useTaxRateQuery, useSaveTaxRateMutation } from './api/tax-rate.hooks';
import { useTaxRateStore } from './store/useTaxRateStore';
import { QuarterRow } from './QuarterRow';

interface TaxRateProps {
  workspaceId: string;
}

const QUARTER_LABELS = ['I квартал', 'II квартал', 'III квартал', 'IV квартал'];

type CabinetOption = { value: string; label: string };

export default function TaxRate({ workspaceId }: TaxRateProps) {
  const { cabinets, loading: cabinetsLoading } = useCabinets();
  const [selectedSid, setSelectedSid] = useState<string | null>(null);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const { showToast } = useToast();

  const { setServerData, resetDraft, isDirty, getDraftMonths } = useTaxRateStore();

  // Auto-select first cabinet
  useEffect(() => {
    if (cabinets.length > 0 && !selectedSid) {
      setSelectedSid(cabinets[0].sid);
    }
  }, [cabinets, selectedSid]);

  const { data, isLoading, isError } = useTaxRateQuery(workspaceId, selectedSid ?? undefined, year);

  const saveMutation = useSaveTaxRateMutation(workspaceId, selectedSid ?? undefined);

  // Sync server data to store
  useEffect(() => {
    if (data?.months) {
      setServerData(data.months);
    }
  }, [data, setServerData]);

  const handleSave = useCallback(async () => {
    try {
      await saveMutation.mutateAsync({ year, months: getDraftMonths() });
      showToast('Налоговые ставки сохранены', ToastType.Access);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ошибка сохранения';
      showToast(message, ToastType.Error);
    }
  }, [saveMutation, year, getDraftMonths, showToast]);

  const handleCancel = useCallback(() => {
    resetDraft();
  }, [resetDraft]);

  const cabinetOptions: CabinetOption[] = cabinets.map((c) => ({
    value: c.sid,
    label: c.name || c.sid,
  }));

  const dirty = isDirty();

  if (cabinetsLoading) {
    return (
      <div className="flex justify-center p-12">
        <Spinner />
      </div>
    );
  }

  if (cabinets.length === 0) {
    return (
      <div className="text-center p-12 text-gray-500 text-sm">
        Нет доступных кабинетов. Добавьте токен во вкладке «Токены и кабинеты».
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto w-full">
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <div className="min-w-64">
          <Select
            options={cabinetOptions}
            value={cabinetOptions.find((o) => o.value === selectedSid) ?? null}
            onChange={(opt) => setSelectedSid((opt as CabinetOption | null)?.value ?? null)}
            placeholder="Выберите кабинет"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            className="flex items-center justify-center w-8 h-8 border border-gray-200 rounded-lg bg-white cursor-pointer text-gray-700 hover:bg-gray-100 transition-colors"
            onClick={() => setYear((y) => Math.max(2025, y - 1))}
            type="button"
          >
            <LucideChevronRight className="w-4 h-4 rotate-180" />
          </button>
          <span className="text-lg font-semibold text-gray-900 min-w-12 text-center">{year}</span>
          <button
            className="flex items-center justify-center w-8 h-8 border border-gray-200 rounded-lg bg-white cursor-pointer text-gray-700 hover:bg-gray-100 transition-colors"
            onClick={() => setYear((y) => y + 1)}
            type="button"
          >
            <LucideChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : isError ? (
        <div className="text-center p-12 text-gray-500 text-sm">
          Ошибка загрузки данных. Попробуйте обновить страницу.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-[10rem_1fr_1fr_1fr] px-4 py-2 gap-3 mb-1">
            <div />
            <div className="text-xs font-semibold text-gray-500 text-center uppercase">Режим</div>
            <div className="text-xs font-semibold text-gray-500 text-center uppercase">Ставка</div>
            <div className="text-xs font-semibold text-gray-500 text-center uppercase">НДС</div>
          </div>

          <div className="flex flex-col gap-0.5">
            {[1, 2, 3, 4].map((quarter) => (
              <QuarterRow key={quarter} quarter={quarter} label={QUARTER_LABELS[quarter - 1]} />
            ))}
          </div>

          <div className="flex gap-2 mt-6">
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
                Отменить
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
