'use client';

import { useState, useRef, useEffect } from 'react';
import clsx from 'clsx';
import { YearPickerButton } from './YearPickerButton';

const MIN_YEAR = 2025;
const MAX_YEAR = 2100;

interface YearPickerProps {
  year: number;
  onChange: (year: number) => void;
  minYear?: number;
  maxYear?: number;
}

export const YearPicker = ({
  year,
  onChange,
  minYear = MIN_YEAR,
  maxYear = MAX_YEAR,
}: YearPickerProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i);

  useEffect(() => {
    if (open && selectedRef.current) {
      selectedRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <YearPickerButton displayValue={String(year)} onClick={() => setOpen((v) => !v)} />
      {open && (
        <div className="absolute z-50 mt-1 w-37.5 rounded-lg border border-gray-300 bg-white shadow-[2px_4px_20px_rgba(0,0,0,0.25)]">
          <div className="flex max-h-96 flex-col overflow-y-auto p-2">
            {years.map((y) => (
              <button
                key={y}
                ref={y === year ? selectedRef : undefined}
                type="button"
                onClick={() => {
                  onChange(y);
                  setOpen(false);
                }}
                className={clsx(
                  'flex h-8 shrink-0 items-center justify-center rounded-lg px-2.5 text-base font-medium transition-colors',
                  y === year
                    ? 'text-primary-700 hover:bg-primary-500/20'
                    : 'text-gray-900 hover:bg-gray-75',
                )}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
