import { useState, useRef, useEffect } from "react";
import clsx from "clsx";
import { ChevronDown } from "lucide-react";

interface SelectProps {
    value: string;
    onChange: (value: string) => void;
    options: string[];
    placeholder?: string;
    renderOption?: (value: string) => string;
}

export function Select({
                           value,
                           onChange,
                           options,
                           placeholder = "Выбрать",
                           renderOption = (val) => val,
                       }: SelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const handleSelect = (val: string) => {
        onChange(val);
        setIsOpen(false);
    };

    // Закрытие по клику вне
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

    return (
        <div ref={ref} className="relative inline-block text-left">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="cursor-pointer inline-flex justify-between items-center w-full px-4 py-2 text-sm text-gray-800 bg-white border border-gray-200 rounded-lg shadow-3xl ring-1 ring-gray-100 hover:shadow-2xl transition"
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
                <div className="absolute z-10 mt-2 w-full rounded-lg bg-white border border-gray-200 shadow-xl ring-1 ring-gray-100 max-h-60 overflow-auto">
                    <ul className="py-1 text-sm text-gray-800">
                        {options.map((id) => (
                            <li key={id}>
                                <button
                                    onClick={() => handleSelect(id)}
                                    className="cursor-pointer block w-full text-left px-4 py-2 hover:bg-blue-50"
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
