import { useState, useRef, useEffect } from "react";
import clsx from "clsx";
import { ChevronDown } from "lucide-react";

interface SelectProps {
    className?: string;
    value: string;
    onChange: (value: string) => void;
    options: string[];
    placeholder?: string;
    renderOption?: (value: string) => string;
    variant?: 'default' | 'outline';
}

export function Select({
                           value,
                           onChange,
                           options,
                           placeholder = "Выбрать",
                           renderOption = (val) => val,
                           variant = 'default',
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

    return (
        <div ref={ref} className="relative inline-block text-left">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(className,
                  "cursor-pointer text-sm inline-flex justify-between items-center w-full px-4 py-2 bg-white rounded-lg shadow-3xl ring-1 ring-gray-100 transition",
                  variant === 'default' && 'text-gray-800 border border-gray-200',
                  variantClass
                )}
            >
                {renderOption(value) || placeholder}
                <ChevronDown
                    className={clsx(
                        "w-4 h-4 ml-2 transition-transform duration-200",
                        isOpen && "rotate-180"
                    )}
                />
            </button>

            {isOpen && (
                <div
                  className={clsx(
                    "text-sm absolute z-[9999] mt-2 w-full rounded-lg bg-white shadow-xl ring-1 ring-gray-100 max-h-60 overflow-auto",
                    variant === 'default' && 'border border-gray-200',
                    variant === 'outline' && 'border border-blue-300 text-blue-700'
                  )}
                >
                    <ul className={clsx(
                      "py-1 text-sm",
                      variant === 'default' && 'text-gray-800',
                      variant === 'outline' && 'text-blue-700'
                    )}>
                        {options.map((id) => (
                            <li key={id}>
                                <button
                                    onClick={() => handleSelect(id)}
                                    className={clsx(
                                      "cursor-pointer block w-full text-left px-4 py-2",
                                      variant === 'outline' ? 'hover:bg-blue-50' : 'hover:bg-blue-50'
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
