'use client';

import { DateRangePicker } from '@/shared/ui/date-picker';
import { useMemo } from 'react';
import clsx from 'clsx';
import { detectPresetByDates, type JamPreset } from '@/app/jam/[id]/model/datePresets';
import { JamActionPlanPopover } from '@/app/jam/[id]/ui/JamActionPlanPopover';
import { type WbJamRowDto } from '@/api/model/wb-jam.types';
import { useFeatureFlag } from '@/features/feature-flags';

interface Props {
  dateFrom: Date | null;
  dateTo: Date | null;
  minDate?: Date;
  maxDate?: Date;
  rows: WbJamRowDto[];
  summary: WbJamRowDto | null;
  onDateFromChange: (date: Date | null) => void;
  onDateToChange: (date: Date | null) => void;
  onPresetChange: (preset: JamPreset) => void;
  onSelectCluster: (textCluster: string) => void;
}

const PRESET_BUTTONS: Array<{ key: JamPreset; label: string }> = [
  { key: 'yesterday', label: 'Вчера' },
  { key: 'week', label: 'Неделя' },
  { key: '30d', label: '30 дней' },
  { key: '90d', label: '90 дней' },
];

export const JamHeaderFilters = ({
  dateFrom,
  dateTo,
  minDate,
  maxDate,
  rows,
  summary,
  onDateFromChange,
  onDateToChange,
  onPresetChange,
  onSelectCluster,
}: Props) => {
  const isActionPlanEnabled = useFeatureFlag('FEAT_JAM_ACTION_PLAN');
  const activePreset = useMemo(
    () => detectPresetByDates(dateFrom, dateTo, minDate, maxDate),
    [dateFrom, dateTo, minDate, maxDate],
  );
  const presets = useMemo(() => PRESET_BUTTONS, []);
  const rangeLabel = useMemo(() => {
    if (!minDate || !maxDate) return '—';

    return `с ${minDate.toLocaleDateString('ru-RU')} по ${maxDate.toLocaleDateString('ru-RU')}`;
  }, [minDate, maxDate]);

  return (
    <div className="py-2.5 px-4 flex gap-4 h-15">
      <DateRangePicker
        startDate={dateFrom}
        endDate={dateTo}
        onStartDateChange={onDateFromChange}
        onEndDateChange={onDateToChange}
        minDate={minDate}
        maxDate={maxDate}
        className="w-50"
      />

      <div className="flex h-10 items-center gap-1 rounded-lg bg-gray-200 p-1">
        {presets.map((preset) => (
          <button
            key={preset.key}
            type="button"
            onClick={() => onPresetChange(preset.key)}
            className={clsx(
              'flex h-8 items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-medium leading-tight transition-colors',
              activePreset === preset.key
                ? 'rounded-md bg-white text-gray-900 shadow-[0_3px_4px_rgba(0,0,0,0.03)]'
                : 'text-gray-700 hover:bg-white/70',
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <div className="paragraph-12m flex flex-col gap-1 self-center">
        <div>Имеются данные по Джем:</div>
        <div>{rangeLabel}</div>
      </div>
      {isActionPlanEnabled && (
        <div className="self-center">
          <JamActionPlanPopover rows={rows} summary={summary} onSelectCluster={onSelectCluster} />
        </div>
      )}
    </div>
  );
};
