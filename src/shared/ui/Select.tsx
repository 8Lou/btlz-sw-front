import { useState } from "react";
import clsx from "clsx";
import { ChevronDown } from "lucide-react";

interface ProductSelectProps {
    value: string;
    onChange: (value: string) => void;
    options: string[];
}

export function Select({ value, onChange, options }: ProductSelectProps) {
    const [isOpen, setIsOpen] = useState(false);

    const handleSelect = (val: string) => {
        onChange(val);
        setIsOpen(false);
    };

    return (
        <div className="relative inline-block text-left">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="cursor-pointer inline-flex justify-between items-center w-full px-4 py-2 text-sm text-gray-800 bg-white border border-gray-200 rounded-2xl shadow-xl ring-1 ring-gray-100 hover:shadow-2xl transition"
            >
                {value === "all" ? "Все товары" : `Товар ${value}`}
                <ChevronDown
                    className={clsx(
                        "w-4 h-4 ml-2 transition-transform duration-200",
                        isOpen && "rotate-180"
                    )}
                />
            </button>

            {isOpen && (
                <div className="absolute z-10 mt-2 w-full rounded-2xl bg-white border border-gray-200 shadow-xl ring-1 ring-gray-100 max-h-60 overflow-auto">
                    <ul className="py-1 text-sm text-gray-800">
                        {options.map((id) => (
                            <li key={id}>
                                <button
                                    onClick={() => handleSelect(id)}
                                    className="cursor-pointer block w-full text-left px-4 py-2 hover:bg-blue-50"
                                >
                                    Товар {id}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
