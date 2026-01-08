import React from 'react';

type Props = {
  onChange?: (value: string) => void;
  value?: string | null;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>;


/** TODO: Это пока некоторая заглушка вместо input-а. Настоящий input будет добавлен в рамках другого ПР. @deprecated */
export default function ExpenseInputCell(props: Props) {
  const { onChange, value, ...rest } = props;

  return (
    <input
      className="w-25 h-8 text-right px-2.5 bg-white border rounded-md border-gray-300"
      type="text"
      {...rest}
      value={value ?? undefined}
      onChange={(e) => onChange && onChange(e.target.value)}
    />
  );
}
