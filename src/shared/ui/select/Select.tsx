import { useState, useRef, useEffect } from "react";
import clsx from "clsx";
import DownIcon from "../../../../public/images/icons/DownIcon";

interface SelectProps {
    className?: string;
    value: string;
    onChange: (value: string) => void;
    options: string[];
    placeholder?: string;
    renderOption?: (value: string) => string;
    variant?: 'default' | 'outline';
    size?: 'lg' | 'md' | 'sm';
    disabled?: boolean;
    width?: number | string;
}

export function Select({
                           value,
                           onChange,
                           options,
                           placeholder = "Выбрать",
                           renderOption = (val) => val,
                           variant = 'default',
                           size = 'md',
                           disabled = false,
                           width,
                           className
                       }: SelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const handleSelect = (val: string) => {
        onChange(val);
        setIsOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    let variantClass = '';
    switch (variant) {
        case 'outline':
            variantClass = 'border border-blue-300 text-blue-700 hover:bg-blue-50';
            break;
        default:
            variantClass = '';
    }

    let sizeClasses = 'text-[14px] h-[40px] px-[12px] py-[11.5px]';
    if (size === 'lg') sizeClasses = 'text-[16px] h-[48px] px-[14px] py-[14.5px]';
    if (size === 'sm') sizeClasses = 'text-[12px] h-[32px] px-[10px] py-[9px]';

    const dropdownTextSize = size === 'lg' ? 'text-[16px]' : 'text-[14px]';
    const optionPadding = size === 'lg'
      ? 'px-[14px] py-[10px]'
      : size === 'sm'
        ? 'px-[10px] py-[8px]'
        : 'px-[12px] py-[9px]';

    const numericWidthToClass: Record<number, string> = {
        80: 'w-[80px]',
        120: 'w-[120px]',
        128: 'w-[128px]',
        136: 'w-[136px]',
        160: 'w-[160px]',
        180: 'w-[180px]',
        190: 'w-[180px]',
        200: 'w-[200px]',
        220: 'w-[220px]',
        240: 'w-[240px]',
        260: 'w-[260px]',
        280: 'w-[280px]'
    };
    const widthClass = width === undefined
        ? 'w-full'
        : typeof width === 'number'
            ? (numericWidthToClass[width] || 'w-[200px]')
            : 'w-[200px]';

    return (
        <div ref={ref} className="relative inline-block text-left">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                disabled={disabled}
                className={clsx(
                  "cursor-pointer inline-flex justify-between items-center bg-white rounded-lg shadow-3xl ring-1 ring-gray-100 transition",
                  widthClass,
                  sizeClasses,
                  variant === 'default' && 'text-gray-800 border border-gray-200',
                  variantClass,
                  // states
                  'focus:outline-none focus:border-[#762ADA] focus:bg-[#F9F9F9]',
                  'active:bg-[#F9F9F9] active:border-[#DBDFE9]',
                  'hover:text-[#78829D] hover:bg-[#F9F9F9] hover:border-[#DBDFE9]',
                  'disabled:text-[#C4CADA] disabled:border-[#DBDFE9] disabled:bg-[#F9F9F9] disabled:cursor-not-allowed',
                  className
                )}
            >
                {renderOption(value) || placeholder}
                <DownIcon
                    className={clsx(
                        "w-4 h-4 ml-2 transition-transform duration-200",
                        isOpen && "rotate-180"
                    )}
                />
            </button>

            {isOpen && (
                <div
                  className={clsx(
                    "absolute z-[9999] mt-2 w-full rounded-lg bg-white shadow-xl ring-1 ring-gray-100 max-h-60 overflow-auto",
                    dropdownTextSize,
                    variant === 'default' && 'border border-gray-200',
                    variant === 'outline' && 'border border-blue-300 text-blue-700'
                  )}
                >
                    <ul className={clsx(
                      "py-1",
                      dropdownTextSize,
                      variant === 'default' && 'text-gray-800',
                      variant === 'outline' && 'text-blue-700'
                    )}>
                        {options.map((id, index) => (
                            <li key={`${id}-${index}`}>
                                <button
                                    onClick={() => handleSelect(id)}
                                    className={clsx(
                                      "cursor-pointer block w-full text-left",
                                      optionPadding,
                                      // hover/active/focus states similar to trigger
                                      'hover:text-[#78829D] hover:bg-[#F9F9F9]',
                                      'active:bg-[#F9F9F9]',
                                      'focus:outline-none focus:bg-[#F9F9F9]'
                                    )}
                                >
                                    {renderOption(id)}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
