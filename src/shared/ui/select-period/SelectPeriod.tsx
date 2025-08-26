'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import clsx from 'clsx';

interface DateRange {
    from: string;
    to: string;
}

interface SelectPeriodProps {
    value: DateRange;
    onChange: (range: DateRange) => void;
    variant?: 'default' | 'outline';
}

export function SelectPeriod({ value, onChange, variant = 'default' }: SelectPeriodProps) {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const handleClickOutside = (e: MouseEvent) => {
        if (ref.current && !ref.current.contains(e.target as Node)) {
            setIsOpen(false);
        }
    };

    useEffect(() => {
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    let variantClass = '';
    switch (variant) {
        case 'outline':
            variantClass = 'border border-blue-300 text-blue-700 hover:bg-blue-50';
            break;
        default:
            variantClass = '';
    }

    return (
        <div ref={ref} className="relative inline-block text-left w-[250px]">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                  "cursor-pointer text-sm inline-flex justify-between items-center w-full px-4 py-2 bg-white rounded-lg shadow-3xl ring-1 ring-gray-100 transition",
                  variant === 'default' && 'text-gray-800 border border-gray-200',
                  variantClass
                )}
            >
                <span>
                  {value.from && value.to
                      ? `${value.from} — ${value.to}`
                      : 'Выбрать период'}
                </span>
                <ChevronDown
                    className={clsx(
                        'w-4 h-4 ml-2 transition-transform duration-200',
                        isOpen && 'rotate-180'
                    )}
                />
            </button>

            {isOpen && (
                <div className={clsx(
                  "absolute z-60 mt-2 w-full rounded-lg bg-white shadow-xl ring-1 ring-gray-100 p-4",
                  variant === 'default' && 'border border-gray-200',
                  variant === 'outline' && 'border border-blue-300 text-blue-700'
                )}>
                    <div className={clsx(
                      "flex flex-col gap-2 text-sm",
                      variant === 'default' && 'text-gray-700',
                      variant === 'outline' && 'text-blue-700'
                    )}>
                        <label className="flex flex-col">
                            С:
                            <input
                                type="date"
                                value={value.from}
                                onChange={(e) =>
                                    onChange({ ...value, from: e.target.value })
                                }
                                className="mt-1 px-3 py-2 border rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </label>
                        <label className="flex flex-col">
                            По:
                            <input
                                type="date"
                                value={value.to}
                                onChange={(e) =>
                                    onChange({ ...value, to: e.target.value })
                                }
                                className="mt-1 px-3 py-2 border rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </label>
                    </div>
                </div>
            )}
        </div>
    );
}
